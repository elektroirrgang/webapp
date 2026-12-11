# Wie Claudes Werkzeuge aufgebaut sind – Vorlage für Elio

Stand 11.12.2026. Zusammengefasst aus den Anleitungen, die Claude selbst für seine Artefakt-Typen Docs, Sheets,
Data und Whiteboard bekommt. Folien und Design brauchen wir nicht. Ein Foto-Werkzeug fehlt in Elio noch und folgt.

**Grundsatz (Max): Wir übernehmen die Funktionen. Aussehen und Bedienung passen wir an Elio und die
Irrgang-Apps an (`STIL.md`), nicht an Claude.**

Die Menüs und Knöpfe selbst sind hier noch nicht beschrieben. Dafür braucht es Screenshots der offenen Werkzeuge
(siehe „Offen“ unten).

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

## 4. Data (Dashboard)

- **Aufbau:** eine Seite aus Kennzahlen, Diagrammen und Tabellen. **Jede Zahl zeigt, woher sie kommt.**
  Daneben gibt es eine Liste „Quellen“ mit Herkunft und Stand jeder Zahl.
- **Quellen:**
  - Live-Abfrage an eine verbundene App
  - Hochgeladene Datei (CSV, JSON)
  - Zeilen, die Leute auf der Seite eintragen (Häkchen, Notizen, Ziele), entweder nur für sich oder für alle
  - Berechnete Werte (Anteil, Summe), nachvollziehbar mit der Rechnung dahinter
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
2. **Tabelle**, weil sie im Betrieb am meisten gebraucht wird: Dropdowns (Status), mehrere Blätter, Fixieren,
   Sortieren und Filtern, bedingte Formatierung, Karte „Fehler beheben“.
3. **Dokument:** Chips (Datum, Status, Person), Aufgabenlisten, Reiter, `@Elio` in der Zeile.
4. **Whiteboard:** Formen, Abschnitte, Arbeitsrahmen, Aufräumen.
5. **Data:** mehrere Karten, Kennzahlen mit Quelle, Filter, später Live-Daten aus den Apps.
6. **Foto:** neues Werkzeug (folgt, sobald Max es zeigt).

## Offen

- Screenshots der offenen Werkzeuge (Werkzeugleisten, Menüs, Rechtsklick, leere Ansicht, Kommentar-Leiste) – Max
  schickt sie oder zeigt sie im Chrome am Firmen-PC. Damit kommt der Abschnitt „Menüs und Knöpfe“ je Werkzeug dazu.
- Foto-Werkzeug: was Claude dort kann.
