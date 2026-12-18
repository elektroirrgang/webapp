# Elio – der KI-Assistent der Irrgang-Apps

Elio ist der eigene KI-Assistent von Elektro Irrgang. Maskottchen „Dot“: rotes Plüsch-Männchen mit Bauhelm und
Grubenlampe (`uebersicht/elio/helm-neo.js`). Grundsatz: **Elio erfindet nichts** – lieber länger recherchieren und
sagen, was nachkontrolliert werden muss.

## Wo was liegt

| Teil | Datei |
|---|---|
| Kern (Chat, Modelle, Werkzeuge, Rechte, Abgleich …) | `src/elio.js` |
| Stil für beide Oberflächen | `src/elio/kern.css` |
| nur Handy und iPad | `src/elio/mobil.css` (Build setzt `:where(html:not(.elio-popout))` davor) |
| nur PC-Fenster | `src/elio/desktop.css` (Regeln beginnen mit `.elio-popout`, die Klasse sitzt am `html`) |
| Werkzeuge im Seitenbereich | `src/elio/module/*.js` + `*.css`, Anleitung `src/elio/module/LIESMICH.md` |
| Zusammenbau | `tools/build.py` (`_elio_js`) und `tools/elio_css.py` |

- Desktop und Mobil sind **zwei getrennte Oberflächen mit denselben Funktionen**. Grundregeln gehören in den Kern.
  iPad und iPhone gelten als mobil (`elioIstDesktop()`).
- Desktop: eigenes Fenster bzw. als App unter `/uebersicht/?elio=1` (Claude-Desktop-Vorbild: Seitenleiste,
  Seitenbereich rechts mit Reitern, Slash-Menü, Plugins, Einstellungen wie in der Übersicht).
- Mobil: eigene Vollbildseite in der Übersicht (`html.elio-seite`). Die mobile Oberfläche soll noch überarbeitet werden.
  Seit 1.97.363 (13.12.2026): Dateiformate – `src/elio/module/dateiformate.js` liest Word (DOCX, grob DOC), Excel (XLSX, XLS), OpenOffice (ODT, ODS, ODP), E-Mail (EML, PDFs/Bilder im Anhang gehen mit), Kontakt (VCF), GAEB (X8x als Positionsliste, D8x/P8x als Text), ETS-Projekt (knxproj ohne Passwort: Gruppenadressen, Geräte, Räume) und ZIP (Inhaltsliste + bis 25 lesbare Dateien, 3 PDFs, 4 Bilder). Vorschau im Satz wie Elios Antworten. Test: `node tools/test/dateiformate.cjs`. Offen: Outlook MSG, DATANORM/UGL, Sprachmemo, Video, CAD.
  Seit 1.97.373 (13.12.2026): ZIP-Vorschau als Verzeichnis (Seitenbereich und Vorschau am Handy): Pfadleiste, Ordner, Dateien zum Öffnen (`elioZipHTML` in dateiformate.js, liest aus d.lesen – klappt auch in gespeicherten Chats; PDFs/Fotos aus dem Archiv nur in der Sitzung). Datei-Reiter im Seitenbereich werden beim Auffrischen nicht mehr neu aufgebaut (Scrollstand bleibt). Seit 1.97.374: Original-ZIP bleibt in dieser Sitzung im Speicher und auf dem Gerät in IndexedDB (`elio_anhaenge`, höchstens 30) – jede Datei darin lässt sich öffnen (Foto, PDF, Video, Ton, Text) oder herunterladen; Pfadleiste erst in Unterordnern.
  Seit 1.97.378 (13.12.2026): Konverter als eigenes Modul im Seitenbereich (`src/elio/module/konverter.js`, „/“-Menü bei den Werkzeugen zwischen Whiteboard und Browser; „Datei umwandeln“ und „PDF in Tabelle“ sind raus). Datei rein, Ziel wählen, fertige Datei raus. Im Browser: Bild ↔ PNG/JPG/WebP/PDF, PDF → Bilder/Text, CSV/Excel/JSON untereinander und nach PDF/Word/HTML/Markdown, Text/Markdown/HTML untereinander und nach Word/PDF (fremdes HTML wird gereinigt). Alles andere geht mit der Datei an Elio: Systemtext `elioKonvSystem`, Elio legt Tabelle/Dokument mit `ausgabe_erstellen` an, die NICHT aufgeht, sondern als Ergebnis im Konverter steht (`elioKonvNimmt`/`elioKonvErgebnis`/`elioKonvEnde`). Word = .doc wie beim Dokument, PDF aus Text/Tabelle über „Drucken“.
  Seit 1.97.380: Konverter arbeitet mit Elio im Hintergrund, NICHT im Chat (`elioKvKi`: eigene Anfrage mit Anleitungen + ausgabe_erstellen/ausgabe_aendern; Ergebnis ohne chatId, steht unter „Artefakte“, Reiter geht nicht auf). Am Ergebnis: Ansehen, „Elio fragen“ (ändert genau diese Datei, im Hintergrund), „Zum Chat hinzufügen“ (Elio-Ergebnis als Karte in den offenen Chat, Browser-Ergebnis als Anhang ins Eingabefeld; dafür fängt `elioDownload` per `ELIO._dlFang` die Datei ab). Kopfzeile „Konverter“ wie bei den anderen Reitern, „Umwandeln“ schwebt unten rechts. Animation C2b (Balken liest, beim letzten Hochfahren taucht das Ziel auf, Datei hebt sich an, Name erscheint) per requestAnimationFrame aus `ELIO_KV.anim`; bei „Animationen reduzieren“ nur Fortschritt. Seit 1.97.379: Symbol Wechselpfeile von Max, Farbe `--elio-kvf` (#4338A8 / dunkel #C0BAFF), im +-Menü ohne Kachel.
  Seit 1.97.383 (14.12.2026): PDFs im Seitenbereich (Datei-Reiter, Konverter „Ansehen“, PDFs in ZIP-Vorschauen) zeigt unser eigener Viewer statt dem des Browsers: `elioPdfDiv(url,name)` setzt ein `.elio-rpdf.pv-seiten`, ein MutationObserver zeichnet jedes davon mit pdf.js wie im Prüfprotokoll-Viewer (pv-blatt/pv-seite), passt sich der Breite an. Konverter: Kopfzeile mit Knöpfen (1.97.382), Ansehen für jede Datei (1.97.381).
  Seit 1.97.365 (13.12.2026): Entwicklerseite „Datei-Symbole“ (Labor → Ansicht, nur Übersicht, `src/dateisymbole.js`/`.css`) – Symbole und Farben aller Dateiformate ausprobieren (Gruppe/Endung, Grundfarbe → vier Werte Hell/Dunkel mit 4,5:1, Motive aus Elio_Dateisymbole_SVG.zip + eigenes Motiv „KNX-Bus“). Nur Entwurf (localStorage `dsym_entwurf`, JSON-Export/-Import); Elio liest den Bestand über `window.ElioDateiBestand()` und bleibt unverändert, bis ein Entwurf ausdrücklich übernommen wird. Seit 1.97.366: eigene SVG-Symbole hochladen (Vorlage 24 × 24 zum Herunterladen); aus der Datei werden nur Formen mit geprüften Werten neu aufgebaut, Farben werden zur Symbolfarbe – auch beim Laden und beim JSON-Import. Seit 1.97.368: Bearbeiten im Seitenbereich rechts (1:1 der Seitenbereich aus Aufträgen, `.vp`, Breite ziehbar), keine Gruppenebene mehr – je Dateityp „Bestand“/„Aus dem ZIP“ übernehmen, Motive direkt im Raster, „Für alle in …“ kopiert auf die Geschwister, „Alle aus dem ZIP übernehmen“. Seit 1.97.369/370: Symbol und Farbe aus dem ZIP getrennt übernehmbar; Mehrfachauswahl wie im Datei-Explorer (Strg/⌘ + Klick, Umschalt + Klick, „Alle auswählen“ je Gruppe, „Mehrere auswählen“ am Handy) – alles im Seitenbereich gilt für die ganze Auswahl; Suche bleibt oben, Hinweise und Knöpfe ganz unten. Test: `node tools/test/dateisymbole.cjs [bilder]`.
  Seit 1.97.352 (13.12.2026): GenUI – Elio kann bedienbare Ansichten (Lichtszenen, Rechner, Checklisten) als Block ```elio-ui in die Antwort setzen. Alles dazu: `docs/elio-genui.md`.
  Seit 1.97.342 (13.12.2026): Seitenleiste mobil 1:1 wie am PC (Logo, Neu/Suchen/Projekte/Artefakte/Geplant/Plugins, Abschnitte mit Menüs,
  Einstellungen und Profil unten). Die Seiten (Einstellungen, Konto, Geplant …) sind mobil Vollbild mit Zurück-Knopf (`elioEpZur`).
  Die PC-Regeln dafür sind in `src/elio/mobil.css` übernommen – bei Änderungen an der Seitenleiste am PC dort mitziehen.
- Achtung CSS: `.elio-popout` sitzt am `html` selbst. Selektoren wie `:root[data-theme] .elio-popout …` greifen
  deshalb nicht – `html.elio-popout[data-theme="dark"] …` schreiben.

## Baukasten der Werkzeuge (Dokument, Tabelle, Daten, Whiteboard, Browser)

Jedes Werkzeug meldet sich mit `elioModul({…})` an. Menüs „Neu“, „+“, „/“, Reiter, Werkzeugleiste, Export,
Datei-Öffnen und Elios Werkzeuge `ausgabe_erstellen` / `ausgabe_aendern` kommen aus den Modulen.
**Neues Werkzeug = neue Datei in `src/elio/module/`**, sonst nichts. Beim Laden darf ein Modul nur sich anmelden
und eigene Konstanten anlegen. Felder: siehe `LIESMICH.md`.

- **Versionen und Teiländerungen (1.97.262):** Jede Ausgabe merkt sich frühere Stände (`ver`), Elio ändert nur Teile
  (Dokument `ersetzen`, Tabelle `zellen`, Whiteboard `elemente_*`). Anzeige folgt: Mini-Picker „Version 3 ▾“ im Kopf, ältere
  Version mit Hinweis und „Wiederherstellen“ (Max, 11.12.2026). Markieren: Eingabe direkt an der Stelle (Max, Variante B).
- Vorlage für alle Werkzeuge: `docs/claude-werkzeuge.md` (Funktionen von Claude übernehmen, Aussehen im Irrgang-Stil).
- **Tabelle = Mappe wie in Excel (1.97.264, Max 11.12.2026):** `inhalt.blaetter` = Blätter mit `zeilen` (Wert oder Formel,
  deutsch mit `;`), `fmt` je Zelle (Excel-Zahlenformat, Rahmen, Schrift, Farben, Ausrichtung), `verb`, `breiten`, `fix`, `cf`;
  dazu `namen` und `hinweise`. Alte Tabellen ziehen beim Lesen in „Tabelle1“ um. Welches Blatt offen ist, merkt sich nur das Gerät.
  - **Rechenkern austauschbar:** Die Tabelle spricht nur über `ELIO_RK` (`src/elio/module/tabelle-kern.js`). Heute IronCalc 0.9.1
    (MIT/Apache-2.0, kostenlos, `vendor/ironcalc/`, 2,5 MB, lädt erst beim Öffnen einer Tabelle; bis dahin rechnet der kleine
    eigene Rechner). Geprüft und verworfen: HyperFormula 4 (proprietär, Preis auf Anfrage), 3.5 (GPL), Univer (Excel-Import nur
    in der Bezahlversion), FortuneSheet (eigene React-Oberfläche, Excel nur über Fremdpaket).
  - Excel öffnen: alle Blätter, Formeln, Formate, Rahmen, Breiten, verbundene Zellen, Fixieren, bedingte Formatierung, Namen.
    Was nicht mitkommt (Dropdowns, Diagramme, Bilder, Kommentare, Makros …), steht in `hinweise`.
  - Excel speichern: über den Kern, danach Schrift Inter → Calibri 11. Vorher die Liste „Was in Excel anders ist“.
  - Blatt-Reiter unten: `+` (leeres Blatt, Excel/CSV als Blatt), Liste aller Blätter, Menü am offenen Blatt (umbenennen –
    Bezüge in Formeln ziehen mit –, duplizieren, verschieben, ausblenden, löschen mit Rückfrage).
  - Elio: `zeilen` (+ `blatt`), `blaetter` für eine ganze Mappe, `zellen` auch als `Blatt!B3`.
- **Tabelle Stufe 2 (1.97.269, Max 11.12.2026):** Drop-downs (`blatt.dd` = `[{bereich, werte}]` oder `{bereich, quelle}`) als farbige
  Tonflächen wie bei Claude; kommen aus Excel mit und gehen als Datenüberprüfung „Liste“ zurück (die Farben nur in Elio).
  Statusleiste unten rechts (Summe ˅ → Mittelwert, Min, Max, Anzahl; Wahl in `localStorage` `elio_tb_stat`).
  Rechtsklick: oben Eingabe „Elio zu B2 fragen …“ (Frage geht mit Tabelle, Bereich und Inhalt in den Chat), dann Ausschneiden,
  Kopieren, Einfügen, Zeilen/Spalten einfügen und löschen (über den Rechenkern, `ELIO_RK.umbau` – Formeln ziehen mit),
  Inhalt löschen, Drop-down, Verbinden. Elio: Feld `dropdowns`.
- **Farbwähler (1.97.274, Max 11.12.2026: „systemweit, erst nur Desktop“):** gemeinsamer Baustein `src/farbwahl.js` + `src/farbwahl.css`
  für alle Apps, aufgebaut wie bei Claude: Reiter „Farben“ (Keine/Automatisch, Graureihe, 8 Farbtöne × 5 Stufen, eigene Farben mit +)
  und „Eigene“ (Farbfeld, Farbton, Pipette wo der Browser sie kann, Hex, „Übernehmen“). Eigene Farben je Gerät in `localStorage`
  `irrgang_farben` (max. 16, Rechtsklick entfernt). Nur am PC (`farbWahlPC()`), Handy/iPad behalten die alten Farbreihen – dafür kommt
  ein eigenes Konzept. Eingesetzt: Tabelle Text-/Füllfarbe (Module melden `farben:{menü:r=>({p,wert,leer})}`), Farbe je Drop-down-Option
  (`dd.farben`, Elio kann sie über `dropdowns[].farben` setzen), Zeichnen (statt Farbauswahl des Systems), Foto markieren und
  Karten-Farben (+). Dark Mode: gespeichert bleibt die echte Farbe (Excel), angezeigt wird sie gespiegelt (`fwDunkel`).
  Offen: Ordnerfarben der Bibliothek (feste, benannte Farben mit eigener Ordnergrafik) haben noch keinen Farbwähler.
- **Formel-Hilfe + Durchgestrichen (Max 11.12.2026):** Knopf S in der Pille (Strg+5 wie Excel). `src/elio/module/tabelle-formeln.js`:
  beim Tippen einer Formel (fx-Feld und Zelle) Vorschläge mit kurzer Erklärung (↑↓, Tab/Enter übernimmt), in der Klammer die
  Schreibweise mit der aktuellen Angabe hervorgehoben + Beispiel. Klick auf „fx“: Hilfe-Fenster (Suche, „So geht's“, Beispiel
  Preisliste, alle Funktionen aus `ELIO_FX` zum Einfügen, „Formel von Elio erklären lassen“). Alle 28 Funktionen in `ELIO_FX`
  sind gegen IronCalc (Sprache de) geprüft – neue nur nach Test aufnehmen. Behoben: Enter im fx-Feld schrieb die Formel per
  „blur“ ein zweites Mal in die Zelle darunter.
- **Dokument Stufe 1 (1.97.280, Max 11.12.2026):** Pille wie Claude: Absatzformat, F K U S, Textfarbe und Hervorheben (Farbwähler;
  gespeichert als `--zf`/`--zb` am Text, im Dark Mode gespiegelt, beim Export echte Farbe), Listen ˅ (Aufzählung, Nummeriert, Checkliste
  `ul.dk-check`/`li[data-ok]`), Einfügen ˅ (Tabelle, Zitat, Codeblock, Trennlinie, Inhaltsverzeichnis `nav.dk-ivz` – aktualisiert sich,
  Datum- und Status-Chip `[data-dk]`), ⋯ (Wörter/Zeichen, Schriftart Standard/Serif/Schreibmaschine in `inhalt.schrift`, Rückgängig).
  Text markieren → Leiste „Elio fragen“ → Eingabe direkt an der Stelle (Variante B), geht mit dem Text in den Chat, Elio ändert per
  `ersetzen`. Markdown kennt jetzt `- [ ]`/`- [x]`, `>`, ```` ``` ````, `---`, `~~…~~`, `[Status: …]`. Pille zu breit (schmaler
  Seitenbereich): „Elio fragen“ nur als Symbol, dann ohne Menü-Pfeile (`elioPilleEng`, gilt für alle Werkzeuge).
  Stufe 2 offen: Kommentare (Faden an Elio), Reiter, Vorschlagen-Modus, Suchen, Zoom, `@Elio` in leerer Zeile.
- **Daten Stufe 1 – Dashboard (1.97.290, Max 11.12.2026):** `inhalt={stand,karten:[…]}`, Karten `zahl` (Kennzahl mit Vergleich, Trend-Pfeil
  gut/schlecht über `gut`, kleiner Verlauf, Rechnung „=“), `diagramm` (`typ` balken/quer/linie/flaeche/ring), `tabelle`, `text`; `breit` = ganze
  Breite. Jede Karte zeigt ihre Quelle (fehlt sie: „Quelle fehlt“), oben „Quellen n“ als Liste. `tabelle=id` macht Werte live (Kennzahl:
  `spalte` + `funktion` summe/mittel/anzahl/max/min, Rechnung im Klartext). Klick auf Balken/Ring-Stück/Tabellenzeile filtert alle Karten
  (gleiche Beschriftung, Esc hebt auf; Kennzahlen bleiben Gesamtwerte), Tooltip überall, Titel/Text direkt bearbeiten, Karte anklicken →
  Pille mit Diagrammart, Breite, ⋯ (Bild, Tabelle, verschieben, entfernen). Export PNG je Karte, CSV (Excel, Semikolon). Farben: geprüfte
  farbenblind-sichere Palette `--dv1…8`, hell/dunkel eigene Stufen, nie nach Rang umfärben. Alte Einzel-Diagramme (`typ/reihen/quelle`) werden als
  eine Karte gelesen (`elioDtNorm`), Elio-Feld `diagramm` bleibt gültig; neu `dashboard` + Teiländerung `karten_hinzufuegen/_aendern/_entfernen`.
  Klassen `elio-dq*` (nicht `elio-dk*` – das ist Dokument/Desktop). „Beispiel ansehen“ füllt ein klar markiertes Beispiel mit erfundenen Zahlen.
  Nächste Stufen (Max entscheidet): Formen Analyse/Bericht/Kurzfilm, Looks, Filter-Leiste (Zeitraum), CSV-Import, Live-Daten aus den Apps.
- **Energie-Rechner (1.97.293, Max 11.12.2026):** Kartenart `rechner` in Daten (`src/elio/module/daten-rechner.js`), `rechner:"pv"|"wallbox"`,
  Eingaben in `werte` (fehlend = Standardwert). PV: Stundensimulation 8.760 h mit typischem Haushalts-Tagesgang, Monatsverteilung, Wetterwechsel
  (40 % sonnige Tage), Speicher (Wirkungsgrad 0,92, Leistung 0,5 C), Wärmepumpe, E-Auto (tagsüber zu Hause → Solarladen) → Autarkie (mit/ohne
  Speicher), Eigenverbrauch, Ersparnis, Amortisation 25 Jahre (Vergütung 20 Jahre). Wallbox: Strom je Phase, Absicherung, Ladezeit, Kosten,
  Verbrenner-Vergleich, Spannungsfall (κ 56), Hausanschluss-Reserve, Hinweise Anmeldung/§ 14a/RCD (sinngemäß). Rechenweg ungerundet. Werte auch
  aus einer Tabelle „Name | Wert“ (Excel-Import) – ⋯ „Werte aus Tabelle holen“/„Tabelle lösen“. Standardwerte Stand 11.12.2026 (EEG 7,70/6,66 ct,
  Strompreis 37,97 ct Destatis 1. Hj. 2026, 950 kWh/kWp) – bei EEG-Änderung in `ELIO_RECHNER`/`elioReVerg` nachziehen. Klassen `elio-rz*`
  (`elio-re*` ist im Kern belegt). Offen: Kundenblatt (PDF mit Irrgang-Kopf), echte Ertragsdaten je Standort.
- **Speicher-Hinweis im Kopf ausgeblendet (1.97.297, Max 11.12.2026):** „Im SharePoint gespeichert“ / „Nur auf diesem PC gespeichert“ steht in keinem Werkzeug mehr – Speichern läuft still im Hintergrund. Sichtbar bleibt nur „Speicher voll“ (`.elio-ast[data-s="voll"]`).
- **Eigene Diagrammfarben (1.97.295, Max 11.12.2026):** Karte wählen → Pille „Farben“ ˅ → Reihe bzw. Ring-Stück → gemeinsamer Farbwähler.
  Gespeichert je Karte `farben:{Name:"#RRGGBB"}` (nach Name, nicht nach Reihenfolge), im Dark Mode über `fwDunkel` gespiegelt (`--dkl/--dkd/--dkc` am SVG),
  gilt auch für Rechner-Diagramme, Bild-Export und Tooltip; „Standardfarben“ setzt zurück. Elio kann `farben` setzen.
- **„Elio fragen“ als Zielmodus wie bei Claude (1.97.301, Max 11.12.2026):** Knopf „Elio fragen“ in der Pille → Zeiger wird zum Fadenkreuz,
  die Stelle unter der Maus wird rot hinterlegt, Hinweis oben (Esc bricht ab) → Klick → kleine Eingabe direkt dort → Enter schickt die Frage mit
  der Stelle als Kontext an Elio. Rechtsklick im Werkzeug öffnet dieselbe Eingabe statt des Browser-Menüs – außer in Textfeldern und im
  Dokument-Text (contenteditable: dort bleibt das Browser-Menü für Rechtschreibung/Einfügen); Tabelle behält ihr eigenes Rechtsklick-Menü.
  Kern in `src/elio.js` (`elioZiel*`), Module liefern die Stelle über `ziel(r,element,event)` → `{el, label, kontext | senden(frage)}`
  (`el` darf ein Objekt mit `getBoundingClientRect` sein): Tabelle Zelle bzw. markierter Bereich (`elioTbFragen`), Dokument Absatz/Überschrift/
  Listenpunkt (`elioDkFragen`), Daten Diagrammpunkt/Kennzahl/Rechner-Feld/Zeile/Karte, Whiteboard Element unter der Maus (`zgTreffer`) oder
  leere Stelle mit Board-Koordinaten. Ohne `ziel` gilt ein allgemeiner Rückfall (nächster Block mit Text). Klassen `elio-ziel*`.
  **Kontext unsichtbar (1.97.303, Max):** Im Chat steht nur die Frage, darunter ein kleines Kärtchen mit der Stelle („Zelle C8“, „Textstelle“,
  „Karte · Mär“, „Stelle auf dem Board“). Der Block `[Tabelle „…“ · …]` bleibt im gespeicherten Text (Elio und Verlauf brauchen ihn) und wird
  nur bei Anzeige, Kopieren, Bearbeiten und Chat-Titel abgetrennt (`elioBezugTeil`, Muster `ELIO_BZUG`). Neue Werkzeuge: Block mit „[Name „Titel““ beginnen.

## Modelle, Werkzeuge, Skills, Rechte

- Modell-Anschluss: `elioAnschluss()` → `claude` oder `openai` (OpenAI-kompatibel, für eine lokale/eigene KI;
  `localStorage` `elio_oai_url`, `elio_oai_key`, `elio_oai_model`). Später soll nexilo der Motor sein.
- Werkzeug-Liste: `elioWzListe()` mit `{d, plugin, bereich, aktiv, run}`; `elioWzBereit(w)` prüft Plugin, aktiv und Rechte.
- Skills: fest eingebaut `ELIO_ANL_FEST` (z. B. `pdf_in_tabelle`), eigene als Datensatz `typ:"elio_skill"`;
  nachgeladen über das Werkzeug `anleitung_lesen`. Entwickler-Seite: Einstellungen › Für Entwickler › „Werkzeuge und Skills“.
- Rechte je Rolle (`elioRolle()` → chef / buero / mitarbeiter, `ELIO_RECHTE`, `ELIO_WERKZEUG_RECHT`).
- Vorprüfung `elioVorpruef` (muss unmerklich schnell bleiben): Passwörter/API-Schlüssel werden blockiert,
  IBAN und Kartennummern erst nach Rückfrage.
- Recherche-Werkzeuge `nachschlagen` und `artikel_lesen`; sichtbare Arbeitsschritte im Chat (`m.schritte`).
- Einstellung „Bewegung reduzieren“ (`elio_ruhig`) gilt pro Nutzer auf allen Geräten (wird abgeglichen).
- **Über dich (1.97.307, Max 11.12.2026: auf der Konto-Seite, Klick auf den Avatar unten – nicht in den Einstellungen):** Abschnitt „Elio“ mit
  Anrede Du/Sie (`elio_anrede`), Freitext „Was Elio über dich wissen soll“ (`elio_ueber`, max. 1.500 Zeichen) und Antwortlänge Kurz/Normal/Ausführlich
  (`elio_laenge`). Gilt sofort, wird je Person abgeglichen. Geht als Block „GESPRÄCHSPARTNER“ (`elioPersonSystem`) in jede Anfrage: Name, Mail,
  Anrede, Rufname, Freitext (hebt keine Regeln auf), Länge. Wer spricht, steht über die Microsoft-Anmeldung fest – keine zweite Prüfung.
  Bei „Sie“ begrüßt Elio mit dem ganzen Rufnamen aus dem Konto („So möchte ich begrüßt werden“, z. B. „Herr Pevec“) und in Sie-Form.
  Offen: mobil gibt es in Elio noch keine Konto-Seite (kommt mit der neuen Mobil-Oberfläche); die übrigen Elio-Texte sind noch in Du-Form.
- **Schreiben (1.97.308, Max 11.12.2026):** feste Skills in `ELIO_ANL_FEST`: `stundenzettel_text` (Regeln aus `texte.js` – Abkürzungsliste steht
  im Skill-Text, bei Änderung von `TX_ABK` nachziehen), `kundenmail` (Kunde immer „Sie“, Elio verschickt nichts), `angebotstext` (Dokument, Auftraggeber oben,
  Inh. Joachim Irrgang, Preise nur aus Vorgabe/Liste, sonst leer), `bericht_schreiben`. Lücken als „[bitte ergänzen: …]“. Im „/“-Menü: Stundenzettel-Text,
  Kundenmail schreiben, Angebotstext, Bericht schreiben (füllen nur den Anfang der Eingabe vor).
- **Ideenliste „Elio fähiger“ (Max 11.12.2026, Reihenfolge abgestimmt):** 1 Über dich ✓ · 2 Schreiben als Skills ✓ (1.97.308) (Stundenzettel-Text mit den Regeln aus
  `texte.js`, Kundenmail, Angebotstext ohne erfundene Preise – Preise nur aus Eingabe/Excel bis SCC angebunden ist, Bericht) · 3 Analysieren
  (PDF/Excel/Fotos → Zusammenfassung, Auffälligkeiten, offene Fragen; Plugin „Prüfen“) · 4 Kontextmaterial (Projekte wie bei Claude, „Elio merkt sich“)
  · später mit SCC/nexilo: Angebote mit Artikeln/Preisen, Stundenzettel aus Aufträgen.

## Plugin „Kunden und Aufträge“ (1.97.391, Max 15.12.2026)

- Werkzeuge `kunde_lesen` (Kontakt, Standorte, Verteiler mit Anzahl FI/Stromkreise, Prüfungen EVSE und Gebäudetechnik, Aufträge, Baustellen,
  Anlagen, Gebäude mit KNX/hydraulischem Abgleich) und `verteiler_lesen` (Verteiler als kurze Liste: Einspeisung, FI, Stromkreise mit
  Schutzorgan, Leitung, Länge, KNX-Kanal und Stellen je Raum). In Apps ohne Verteiler-Aufnahme gibt es dazu `kunden_suchen` aus diesem Plugin.
- Daten kommen direkt aus `DB` (`elioKdAn()`), Rechte `kunden_lesen`. Regel `ELIO_KD_LESEN_REGEL`: erst lesen, nicht raten; fehlt etwas,
  in einem Satz sagen und gezielt nachfragen – keine allgemeinen Normaufzählungen als Ersatz.
- Anlass: Elio fand den Verteiler beim CVJM Hermesdorf nicht – es gab kein Werkzeug, das Verteiler lesen konnte.

## nexilo

- nexilo (UPBITS) läuft **lokal auf dem Firmenserver**; nur KI-Anfragen gehen nach Frankfurt bzw. München,
  nie außerhalb Deutschlands.
- Erkenntnisse (Dez. 2026): Assistenten mit Werkzeugen, Workflows, Wissensbasis; API-Workflows = HTTPS-Endpunkte,
  deren Parameter die KI füllt; öffentliche API mit `assistant_id`, SSE-Stream, Header `X-Api-Key` + `X-Workspace-Id`.
- Geplante Architektur: nexilo ruft einen eigenen Werkzeug-Dienst auf dem Firmenserver auf; die Elio-Oberfläche bleibt.
- Offene Fragen an UPBITS stehen im Dokument „Elio und nexilo – offene Punkte und Fragen an UPBITS“ (Claude-Artefakt).

Wie Claudes eigene Werkzeuge (Docs, Sheets, Data, Whiteboard) aufgebaut sind und was davon für Elio fehlt:
`docs/claude-werkzeuge.md`.

## Abgleich zwischen Geräten

- Heute: eine Datei `_stand.json` im SharePoint (`<Datenordner>/elio/<mail>/`), abgefragt beim Start, alle 10 s,
  beim Zurückkehren ins Fenster und 4 s nach jeder Änderung. Chats: der neuere gewinnt (`zeit`/`geaendert`),
  Löschungen als Grabstein. Einstellungen (Angepinnt, Abschnitte, Archiv, Filter …) je Schlüssel mit eigener Zeit.
- **Feste Anforderung für den Datenbank-Umbau (Max 11.12.2026):** echte Live-Synchronisation. Arbeitet man auf einem
  Gerät, erscheint es sofort auf den anderen (Laptop, Firmen-PC, Handy). Also Server schickt Änderungen aktiv
  (WebSocket oder Server-Sent Events), Ziel unter etwa 1 s, kein Abfragen im Takt mehr.

## Plugin „Berichtsheft“ (geplant, Max 11.12.2026)

- **Nur für Azubis.** Erkannt über die Stufe in der Mitarbeiterliste: `maStufe(m).k==="azubi"` (zeigt „Azubi · 3. Lehrjahr“,
  nach Ausbildungsende automatisch Geselle). Keine neue Rolle nötig.
- **Stil lernen:** Der Azubi exportiert einmal sein Berichtsheft aus der Ezubis-App als PDF und gibt es Elio. Elio liest daraus
  Tagesberichte und Zusatzberichte (Wochenberichte), merkt sich die Beispiele **beim jeweiligen Azubi** und schreibt danach in
  seinem Stil. Nur der Azubi selbst sieht seine Beispiele.
- **Ausgabe:** als Text mit Kopieren-Knopf (Ezubis hat keine Schnittstelle), sauber getrennt mit Datum, KW und Titel –
  Aufbau wie in Ezubis (Max schickt noch, wie Ezubis das unterteilt).
- **Zusatzbericht:** Elio sucht aus den Tagesberichten der Woche ein Thema, das noch nicht behandelt wurde, und arbeitet es aus.
- **Aufbau des Ezubis-Exports** („Ausbildungsnachweis“, PDF, „Powered by Zubido“), aus Max' Export gelesen:
  - Deckblatt: Name, Ausbildungsberuf, Betrieb, Ausbildungsdaten, Modus (Wochenberichte), Statistik.
  - Je Woche eine Seite „Ausbildungsnachweis #n“ mit Zeitraum und KW, Signatur-Zeile („Signiert von … am …“),
    Tagesleiste Mo–So mit Art je Tag (Betrieb, Schule, Frei, Krank, Urlaub, Anderes).
  - Block **Betrieb** mit Wochenstunden (z. B. 31:15): je Tag ein Absatz, getrennt durch „—“, am Ende in eckigen Klammern
    Beginn und die Positionen aus dem Ausbildungsrahmenplan, z. B. „[7:30 - D/1/a, D/2/a, A/2/h]“.
  - Block **Schule** mit Stunden: Unterricht nach Doppelstunden, am Ende „[8:00]“.
  - **Zusatzberichte** im Anhang: „Zusatzbericht <Datum>“, KW, „<Datum> · Wochenbericht“, Titel (z. B. „Wechselschaltung“),
    dann Fachtext mit Zwischenüberschriften (Funktionsweise, Vorteile …).
  - Elio soll genau so ausgeben: je Tag Absatz + Klammer mit Uhrzeit und Rahmenplan-Positionen, Zusatzbericht mit KW,
    Datum, Titel und Abschnitten.
- **Woher der Inhalt kommt:** Seit 1.97.286 tippt der Azubi je Tag Stichpunkte selbst (Art, Beginn, Stichpunkte). Später, mit
  ERP (SCC) und nexilo, sucht Elio im Hintergrund anhand des Azubis und des Datums, wo er war (Auftrag, Stundenzettel-Text) und
  füllt die Stichpunkte vor.
- **Stand 1.97.286 (Modul `src/elio/module/berichtsheft.js`):**
  - Ezubis-PDF wird im Browser gelesen (pdf.js). Gespeichert werden die letzten 8 Wochen (Betrieb/Schule je Tag), die letzten
    5 Zusatzberichte und alle Zusatzbericht-Themen – in `elio_bh_stil`; die Wochen in `elio_bh_wochen` (12 Wochen). Beides wird nur
    in den eigenen Elio-Ordner des Azubis abgeglichen.
  - Elio schreibt je Tag einen Absatz im Stil der Beispiele (Rechtschreibung korrigiert, nichts erfinden), Rahmenplan-Positionen
    nur, wenn eine vergleichbare Tätigkeit in den Beispielen steht, und einen Zusatzbericht zu einem Thema, das noch nicht in der
    Themenliste steht (oder zum vorgegebenen Thema). Ausgabe je Tag und Zusatzbericht (Titel/Text) mit Kopieren-Knopf.
  - Ezubis-Aufbau (Screenshots von Max, 11.12.2026): Woche mit Leiste Mo–So, Tag wählen, Art-Chips; je Tag Einträge
    „Tätigkeit“ + „Dauer“. Die Klammer „[7:30 - A/10/j]“ im Export ist **Dauer** und Rahmenplan-Positionen (Wochensumme =
    Summe der Tage), nicht der Beginn. Elio bildet das seit 1.97.287 nach, im Ezubis-Gelb `#F4D300`.
  - Übersicht (1.97.288) wie die Ezubis-Startseite: Profil, Ring „offen/geschrieben“, aktuelle Woche, offene Wochen,
    Zusatzberichte (Liste nach Monaten, „Von Elio“ markiert). Geschrieben = in Ezubis mit Text oder signiert (aus dem PDF)
    – ein Entwurf von Elio zählt nicht (1.97.290); offen = alle anderen Wochen ab der ersten Ezubis-Woche bis einschließlich der laufenden. Ohne Stati abgelehnt/eingereicht.
  - Vergleich mit Ezubis (1.97.289): Beim Einlesen wird das ganze Heft lokal abgelegt (`elio_bh_ezubis`, ca. 300 KB, nur auf
    diesem Gerät). Wochen und Tage aus Ezubis zeigen ihren Text, Dauer und Positionen; Zusatzberichte aus Ezubis lassen sich öffnen.
    Ein alter Import ohne Wochenliste zeigt statt falscher Zahlen „Einmal neu einlesen“.
  - Schnittstelle: keine öffentliche Ezubis-API gefunden (Stand 11.12.2026) – Übergabe bleibt Kopieren.

## Reaktionen und Rückmeldungen (1.97.305, Max 11.12.2026)

- **Emoji per Rechtsklick** auf eine Nachricht (👍 👎 ❤️ 😂 😮 🤔): zeigt die Stimmung; geht als „[Der Mitarbeiter hat … reagiert]“
  im Verlauf an Elio. Gespeichert als `reakt` an der Nachricht. Markierter Text behält das normale Rechtsklick-Menü.
- **Daumen unter der Antwort = Rückmeldung zur Auswertung**, nicht für den Chat: je Antwort ein Eintrag mit ID (`rm-…`) in
  `<dataFolder>/elio/_rueckmeldungen/<id>.json` (Frage, Antwort, Gründe, Text, Nutzer, Rolle, Modell, Version, Schritte, Dauer).
  Ohne Verbindung wartet er in `elio_rm_warte` und wird beim nächsten Abgleich geschickt; Daumen zurücknehmen löscht den Eintrag.
- **Modul „Rückmeldungen“** (nur Entwickler): Liste mit Filter Gut/Schlecht und JSON-Export. Claude lernt daraus nicht von selbst –
  die Auswertung fließt von Hand ins Handbuch, die Normen oder Elios Anweisungen.

## Geplant – Aufgaben, Routinen, Workflows (1.97.311, Max 11.12.2026, wie „Modi und Routinen“ bei Samsung)

- Seite „Geplant“ in der Seitenleiste mit drei Reitern. Code: `src/elio/module/geplant.js` (+ `.css`), Daten `elio_geplant` (abgeglichen).
- **Aufgaben:** Titel, Fälligkeit (Datum/Uhrzeit), Erinnern, „Elio erledigt das“ mit Anweisung; Ring = erledigt.
- **Routinen:** Name, Wochentage, Uhrzeit, Anweisung, Quellen (Kalender, Aufgaben, Handbuch, Normen; bald: Kunden & Fristen,
  E-Mails, SCC, nexilo), Ergebnis. Vorlagen: Morgen-Briefing (Mo–Fr 7:00), Berichtsheft-Erinnerung (Fr 13:00, Azubis), Prüffristen der Woche.
  Fällige Routinen/Aufgaben: roter Punkt an „Geplant“, „Jetzt ausführen“ startet einen Chat im Abschnitt „Geplant“.
- **Workflows:** Wenn (Ereignis) → Dann (Aktion), mit Vorlagen. Laufen erst mit der Datenbank auf dem Firmenserver.
- **Baukasten (1.97.312):** Routinen und Workflows sind eine Kette aus Bausteinen (Puzzlesteine): Auslöser (Zeitplan / Wenn …)
  → Lesen (E-Mails, Kalender, Aufgaben, Prüffristen, Handbuch) → Elio (Anweisung, Sortieren, Zusammenfassen) → Ausgeben (Chat,
  Hinweis, Mail senden, Aufgabe anlegen, Berichtsheft). „+“ zwischen zwei Steinen fügt ein, ⋮ verschiebt/entfernt. „Testlauf“ spielt
  die Kette ohne Folgen durch (Status-Ring je Stein, Ergebnis unten). Nicht angebundene Steine tragen „bald“ und werden übersprungen.
- Echte Zeitsteuerung ohne offenes Elio und Mails brauchen Firmenserver bzw. Graph-Mail-Freigabe (IT) – Oberfläche ist dafür vorbereitet.

## Beitrags-Werkstatt – Handbuch und Normen mit Elio schreiben (1.97.313, Max 11.12.2026)

- Im Seitenbereich der beiden Bücher: Funken-Knopf oben = neuer Beitrag, am Artikel = „Mit Elio überarbeiten“. Code `src/elio/module/werkstatt.js`.
- Eingabe: Titel, (Normen: Grundlage), Kapitel, Stichpunkte, gewünschte Bausteine (Schritte, Tabelle, Hinweis, Warnung, Checkliste,
  Anruf-Knopf, offene Fragen, Schaubilder). Elio schreibt im Textformat der App (hbMd), Stil nach einem Beispielartikel desselben Kapitels.
- Vorschau 1:1 mit den Renderern der Übersicht; „Ändern lassen“ (Freitext) oder „Text bearbeiten“ (roh).
- Elio gibt nie selbst frei: Handbuch neu = Entwurf (stand 0, `entwurf:{von,am,mitElio}`), Überarbeitung = Vorschlag am Artikel →
  Freigabe wie bisher in der Übersicht. Normen: neue Datenart `normen` (KINDS, Ablage „Kundendaten“); Entwürfe/Vorschläge sehen nur
  Chef/Büro (`hbDarf`), Freigabe in der Werkstatt („Warten auf Freigabe“). Ungeprüfte Normen-Entwürfe nutzt Elio nicht als Quelle.
- Normen: nie Normtext im Wortlaut; unsichere Werte als „?? “ markieren. Handbuch: interne Abläufe nie erfinden, sondern „?? “.

## Zeichen-Engine für Prinzipskizzen (1.97.314, Max 11.12.2026)

- `src/skizze.js` (in der Übersicht mit den Handbuch-Dateien eingebaut), Stil in `src/felder.css` (`.skz`, Farben über Variablen,
  L/N/PE aus den Normen-Schaubildern `.nrg`). Elio malt nie selbst, er beschreibt die Skizze als JSON; die Engine zeichnet mit festen
  Symbolen (Messgerät, Kasten, Staberder, Erdungsanlage, Haus, Lampe, Motor, Steckdose, Erde, Punkt, Zange), Leitungen in Aderfarben,
  Strompfeil, Maßlinien, Nummern-Marken. Stil `bild` (Flächen, Standard) oder `tech` (Linien). Raster 1 Einheit = 20 px.
- Im Artikeltext eine Zeile `[[skizze {…json…}]]` – hbMd, Baukasten (Baustein „Prinzipskizze“, nur ansehen), Vorschaubild im Buch,
  Filter „Mit Schaubild“. Elio bekommt beim Nachschlagen nur „[Skizze: Titel]“ statt der Daten.
- Werkstatt: Baustein „Prinzipskizze (Elio zeichnet)“. Elio liefert zu jeder Skizze **immer zwei Varianten**, die sich sinnvoll
  unterscheiden (entscheidet selbst: Aufbau, Detailgrad, bild/tech) – im Text als Platzhalter `[[skizze:N]]`, Auswahl „Diese nehmen“.
  Speichern erst, wenn gewählt ist; dabei wird die gewählte Variante als `[[skizze {…}]]` in den Text geschrieben.
- Vorbilder (1.97.315, Max: „die aktuellen Zeichnungen dort reinmachen, dann soll sich das daran orientieren“):
  `src/skizze-vorbilder.js` – die bestehenden Mess-Schaubilder des Normenbuchs (Niederohm, Isolation, Fehlerschleife, Maschine PE/Iso/
  Zange/Schleife) plus Erdung in der Engine-Sprache nachgebaut. Die Originale in `normen-grafik.js` bleiben unverändert. Beim Zeichnen
  bekommt Elio die 3 passendsten als Beispiel-JSON (Stichwort-Treffer, `skzVorbilder`) und die 2 passendsten Originale als Bild
  (im Browser gerastert, `elioWkSkzPng`). Neue Zeichnungen dort ergänzen, dann lernt Elio sie mit.
- Engine-Teile dafür: `schiene` (L1/L2/L3/N/PE, Anschluss `id@x`), `trafo`, `kreuz`, Kasten mit `rahmen` pe/strich, `farbe` pe,
  `textLage`; Messleitung `farbe:"mess"` mit `kurve`; Index mit Unterstrich (`R_LO` → R<sub>LO</sub>).
- Alle Zeichnungsarten (1.97.316, Max: „Der soll am Ende alles generieren können“): freie `formen` (rechteck, kreis, linie mit
  glatt/pfeil/strich, bogen), Schaltzeichen (kondensator, widerstand, schalter, sicherung, warnung, blitz, sk1–sk3), `diagramm`
  (Achsen, Kurven aus Punkten/Sinus/Abklingen, Hilfslinien), `balken`, `schritte`. Alle 28 Normen-Schaubilder stehen jetzt als
  Vorbild in `skizze-vorbilder.js` (29 mit Erdung). Neue Zeichnungen im Normenbuch: einmal dort nachtragen, dann nutzt Elio sie.

## Rechenkarte im Chat (1.97.317, Max 11.12.2026: Variante A)

- `src/elio/module/rechnung.js` / `.css`. Elio schreibt einen Block ```` ```rechnung ```` mit Zeilen `titel:`, `gegeben:`, `schritt:`,
  `formel:`, `einsetzen:`, `rechne:`, `ergebnis:`, `hinweis:`, `fazit: ok|warn|nein | Ergebnis | Satz` (kein JSON → keine Escape-Fehler).
  Regel steht im Systemprompt (`ELIO_RK_REGEL`). `elioAbsatz` erkennt die Sprache am Codeblock.
- Formelsatz: kleine LaTeX-Teilmenge (`\frac`, `\sqrt`, `\sqrt[3]`, `_`/`^` auch gestapelt, griechische Buchstaben, `\cdot`, `\le` …),
  Klammern wachsen mit Brüchen/Wurzeln, Minus wird echtes Minuszeichen. Lange Zeilen am Handy seitlich wischbar.
- Nachrechnen: `rechne:` wird mit eigenem Parser (kein eval) exakt gerechnet, Winkel in Grad, Namen aus `gegeben` und früheren
  Ergebnissen. Die Karte zeigt immer den eigenen Wert (10 gültige Stellen); weicht Elio um mehr als 0,5 % ab, steht „Nachgerechnet – Elio hatte …“ darunter.

## Offene Punkte (Stand 11.12.2026)

1. Claudes Menüs für Dashboard, Docs, Sheets und Whiteboard 1:1 ansehen (mit Max am Firmen-PC in Chrome) und
   für die Werkzeuge übernehmen.
2. „Mitten drin ändern“: Elio liest den aktuellen Stand und ändert nur Teile; „Kommentare an Elio“ an einer Stelle.
3. Mobile Oberfläche neu gestalten (Max liefert Screenshots).
4. Antworten von UPBITS abwarten; Werkzeug-Dienst neben nexilo, Test-Werkzeug (z. B. `nachschlagen`) mit
   Test-Assistent; nexilo-Anschluss in Elio.
5. Nächste Plugins: Prüfen, Kunden/Aufträge, E-Mails. Verteiler-Werkzeuge in die Übersicht.
6. Elio-Anmeldeseite / eigene Web-App, Websuche, bessere Suche, Seiten „Projekte“ und „Geplant“.
7. Tabelle, nächste Stufen (Reihenfolge `docs/claude-werkzeuge.md` §6): bedingte Formatierung und fixierte Zeilen auch
   anzeigen, Sortieren/Filter, „Fehler beheben“, Rahmen-Menü, Zoom, Rückgängig (Strg+Z). Danach Versionen-Picker und Markieren (Variante B) in allen Werkzeugen.

## Verteiler-Aufnahme im Elio-Chat (18.12.2026, Max: „eine Oberfläche, keine doppelte Instanz“)
- „Mit Elio aufnehmen“ (Verteiler + in der Gebäudetechnik) und „Mit Elio“ am Verteiler öffnen den echten Elio-Chat. Den Ablauf führt weiter der
  Aufnahme-Motor `vt-elio.js` (VE, JSON-Entwurf Platz für Platz); er schreibt über `window.__elioVt` (start/elio/ich/male/zu in elio.js) in Elios Verlauf.
  Eigene Ansicht `vtelio` nur noch als Rückfall ohne Elio. Eingaben/Fotos im Elio-Chat gehen an `veText`/`veFotoUrls`, Knöpfe an `veChip` (`data-elio="vtchip"`).
- Kontextbox Karte `typ:"vt"` (`elioVtKarte`): Foto mit groben Rahmen (KI liefert je Gerät `foto` + `box` in %, grün sicher, gelb = `unsicher`),
  Umschalter Foto/Zeichnung, Rückfrage mit Ausschnitt (`veAusschnitt`) und Antwort-Knöpfen, am Ende die Zeichnung (`veVorschau`) mit „Anlegen“.
- Reihenfolge: zuerst „neuer oder vorhandener Verteiler“ (wenn der Kunde schon welche hat), dann Fotos, dann unsichere Geräte (Foto näher / Vorschläge / Später),
  dann FI-Zuordnung, Bezeichnungen, Name, Kunde/Standort, Anlegen.
- Lernen ohne Freigabe: Antworten auf Rückfragen und Korrekturen landen in `localStorage` `elio_vt_erfahrung` (max. 60) und gehen bei jeder Aufnahme
  als „Erfahrungen“ in den System-Prompt (`veSystem()`). Später geräteübergreifend (Datenbank/nexilo).
- Seit 1.97.685 auch Elio in Übersicht/Elio-App: „Verteiler aufnehmen“ (Text erkannt in `elioSenden`, ohne KI) startet `elioVtStarten` → der Motor läuft im unsichtbaren
  Gebäudetechnik-Rahmen (`__elioGt.vtStart`, `vt()`), Speichern im Rahmen wird über `__elioVt.speichern` hier mit `saveRec` nachgeholt, „Verteiler öffnen“ springt per `appSprung`
  in die Gebäudetechnik. Stile der Zeichnung (leg-/kf-/ve-) kopiert `elioVtStil` aus dem Rahmen. Fotos wählt immer die sichtbare App (`vtchip` foto/legende/detail).
- Rückfragen am Handy (< 744 px) als Blatt von unten (`elioVtBlattAuf`, Max: Variante B): Antworten mit Buchstaben A, B, C …, „Selbst eingeben …“ als letzte Zeile,
  „Später“ unten, Foto-Knöpfe als roter Hauptknopf. Nur echte Fragen – reine Aktionen (`ELIO_VT_AKTION`) bleiben Knöpfe im Chat. Antworten per Knopf beantwortet der Motor
  selbst (keine KI, keine Token); nur „Selbst eingeben“ geht an die KI.

## Verteiler aufnehmen auch in der Übersicht (17.12.2026, Max)
- Elio in der Übersicht und in der Elio-App (`/uebersicht/?elio=1`) hat jetzt dieselben Werkzeuge wie in der Gebäudetechnik:
  `verteiler_entwurf_speichern`, `kunden_suchen`, `kunde_anlegen`, `verteiler_anlegen`.
- Technik: Die Gebäudetechnik wird bei Bedarf unsichtbar als Rahmen geladen (`../echeck/?elio-dienst=1`, stellt `window.__elioGt` bereit).
  Dort laufen `vtImpLesen`/`vtAusZeilen`; ihr Speichern wird abgefangen und in der Übersicht mit `saveRec` nachgeholt (Abgleich wie gewohnt).
  Kunde und Standorte werden vorher in den Rahmen kopiert (auch frisch von Elio angelegte). Das Zeilenformat (`VTI_KI_SYSTEM`) setzt `build.py` per `/*VTKI*/` in die Übersicht.
- Werkzeuge dürfen seitdem asynchron sein (`await w.run(...)` in der Werkzeug-Schleife).
- „Verteiler öffnen“ führt aus der Übersicht in die Gebäudetechnik (`#vt=<Gebäude>~<Verteiler>`, am PC neuer Tab).
- Seit 1.97.546: `verteiler_anlegen` kennt `art` (hv/uv/gw), bei `hv` einen `zaehlerschrank` (Felder z/v/m/t von links nach rechts, Zähler mit Zweck,
  Nummer, Bezeichnung, 3pkt/ehz, SLS; Bestand) und `nachgeschaltete_verteiler_ids` (bestehende UVs werden per `vonVId` verknüpft, nicht neu angelegt).
  Umsetzung in `vtZsAus`/`vtAusZeilen` (verteiler.js). `kunden_suchen` liefert Verteiler jetzt mit `verteiler_id`.
- Seit 1.97.547: Zähler im Zählerschrank können `vorsicherung:"neozed"` (+ `vorsicherung_a`) haben – gespeichert als `zp.vs`, gezeichnet als D02 oben über dem Zähler.
  Dreipunkt-Zähler mit Nummer (oder im Bestand) werden im Schrankbild als Zähler gezeichnet. Zeilenformat kennt „Zwischenzähler; …“ (Drehstrom „4 TE“).
  Live-Abgleich: Übersicht/Elio-App hören auf BroadcastChannel „irrgang-gt“ (wie Gebäudetechnik). /elio/ prüft /VERSION selbst und lädt im ruhigen Moment neu.

- 17.12.2026 (1.97.551): Elio-Werkzeug `verteiler_aendern` (Name, Bauart, einzelne Zähler inkl. NEOZED, nachgeschaltete Verteiler, Verteilerfeld ersetzen); `verteiler_lesen` zeigt Zählerschrank-Felder/-Plätze und Speisung. Zählerplatz-Fenster: „Vorsicherung über dem Zähler“ (NEOZED D02, Nennstrom), wenn kein SLS. NEOZED im Zählerfeld auf der oberen freien Hutschiene; im Verteilerfeld als D02-Elemente, Geräte ohne Bild (Klingeltrafo, Zwischenzähler) als beschriftete Fläche statt Blindabdeckung; „LS; …“ ohne Nennstrom → Bezeichnung ohne „LS“.

- 17.12.2026 (1.97.554): `verteiler_lesen` zeigt unter „Hutschienen“ alle Geräte je Reihe (auch NEOZED, Klingeltrafo, Zwischenzähler, Leerplätze). `verteiler_aendern` mit `geraete_einfuegen` (hinter Kennzeichen / ans Ende einer Reihe), vorhandene Stromkreise bleiben samt Leitungen. „LS; Klingeltrafo“ = Automat, kein Gerät.

- 17.12.2026 (1.97.555): `verteiler_aendern` mit `geraete_entfernen` (Kennzeichen) – falsch eingelesene Geräte (z. B. „Klingeltrafo LS“ als Gerät -F3) im selben Aufruf entfernen und richtig einfügen.

- 17.12.2026 (1.97.559): Material anfordern am iPhone als Irrgang-Blatt (`anfDialogIOS` in anforderung.js): Positionen einzeln, Abgleich mit der Produktdatenbank in der App (`anfAbgleich`), unklare Zeilen prüft Elio im Hintergrund über `window.__elioFrage` (nur mit Claude-Key), Zettel-Foto liest Elio ab, Sprechen über `kiAufnahme`. Treffer-Blatt mit Suche. Gespeichert je Position `pid`, `pn`, `nr`; dazu `bis`, `wohin`, `kundeId`. Neue Status: Rückfrage (`fragen`, NICHT `verlauf` – das ist die Änderungsgeschichte), Abgelehnt (`grund`), Bestellt mit `bestellt:{bei,liefer,notiz}`.

- 17.12.2026 (1.97.561): Material anfordern auch am PC und in der Baustelle mit demselben Formular (Fenster statt Blatt, Unterseiten über `anfUnter` mit „Zurück“, Wohin als Chips, Datum als Feld). Besichtigung „In Materialanforderung“ übernimmt die Positionen.

- 17.12.2026 (1.97.562): Blätter im hellen Modus: Gruppen über `--blatt-grp` (hell #EDEEF2, dunkel wie Dock), Felder/Chips darin `--blatt-feld` (hell weiß) – vorher Dock-Farbe, im Hellen fast weiß auf weiß. Material-Abgleich: Kürzel (ADN-/AEH-Hülse = Aderendhülse), mm² bleibt als mm, Zahlen nur als ganzes Wort; Eingabe wird auch beim Verlassen des Feldes übernommen.

- 17.12.2026 (1.97.566): Material-Positionen: Produktbild links, Menge rechts; Titel = Name des erkannten Produkts (`anfTitel`, außer von Hand `tMan`); Positions-Blatt mit −/+ und Einheiten-Menü, Einheit vom Produkt wenn keine gesagt (`uAuto`); Datum-Chip mit unsichtbarem echtem Datumsfeld darüber (iOS); Spracheingabe direkt im Feld (`anfSprechen`), danach ordnet/korrigiert Elio (`anfSprachText`), ohne Elio `anfSprachFix`. Abgleich trennt Tokens nicht mehr am Komma in Zahlen (3×1,5).

- 17.12.2026 (1.97.567): Material-Abgleich: „PTU-Klemme“ = Pollmann N/PE/A 14-S aus dem Verteilerkatalog (Vorrang, Titel „PTU-Klemme PE/N/grau“); Elio-Antworten (Sprache/Zettel) nur als echte Positionen (`anfNurPositionen`, keine Anmerkungen).

- 17.12.2026 (1.97.568): Material sagen und Zettel als eigenes Blatt (`anfSpBlatt`): großer Kreis, Live-Text „Verstanden“, darunter was Elio daraus macht (Bild, Punkt, Menge, × zum Entfernen); ✓ übernimmt alle (auch wenn Elio noch ordnet), X verwirft; Zettel mit Foto oben und „Neu fotografieren“. Am PC als Unterseite mit Verwerfen/Übernehmen.

- 17.12.2026 (1.97.569): „Material sagen“ sortiert live: bei jeder Sprechpause (1,1 s) ordnet Elio das ganze Gesagte neu (`anfSpLive`), gleiche Zeilen bleiben, Entferntes bleibt weg, „ich meinte …“ ersetzt; ✓ wartet auf laufendes Sortieren.

- 17.12.2026 (1.97.572): Material sagen: Elio antwortet beim Ordnen als JSON (`anfOrdnen`), kaputte Antworten ändern die Liste nicht (vorher „Output:“/„Die Eingabe: …“ als Positionen, Liste sprang); Abstände im Blatt.

- 17.12.2026 (1.97.573): Labor → Benachrichtigungen → „Test ans Handy senden“ (`labTfDlg` in labor.js): PC schreibt test-<konto>.json in den Vorführ-Ordner der Firmen-Cloud, andere Geräte desselben Entwickler-Kontos prüfen alle 4 s (sichtbar) und zeigen Update-Leiste, Hinweis, Banner oben oder Systembenachrichtigung; Rückmeldung test-<konto>-ok.json.

- 17.12.2026 (1.97.574): Leiste unten (Hinweise, „Update verfügbar“) nach Variante B (`elioSnackPlatz`): gleiche Höhe wie der schwebende Knopf rechts (Elio/System-„+“), genauso hoch, vom linken Rand (PC: neben der Seitenleiste, höchstens 640 px breit) bis kurz vor den Knopf. Ohne Knopf: Handy über dem Dock, PC/iPad unten rechts.
- 1.97.575 (17.12.2026): iPhone – alle restlichen Fenster als Irrgang-Blatt (blattAuto, Übersicht + Baustelle), Anrufen-Auswahl bei mehreren Nummern, Reihenfolge der Leiste mit Griff.
- 1.97.576 (17.12.2026): iPhone – Blätter ohne Eingabefeld nur so hoch wie der Inhalt.
- 1.97.577 (17.12.2026): Textgröße mit Schieberegler wie bei Apple, 7 Stufen, Normal genau in der Mitte, Vorschau im Fenster.
- 1.97.578 (17.12.2026): Textgröße – echter Schieberegler wie bei Apple (Knopf folgt dem Finger, rastet ein), App übernimmt die Größe erst beim Schließen.
- 1.97.579 (17.12.2026): Aufträge am Handy neu – Liste nach Tagen (Zeilen oder „Heute als Karte“ wie Startseite, umschaltbar im Ansicht-Knopf), Pillen Alle/Meine/Notdienst, Vorgang als Irrgang-Blatt (iPhone); Hinweisleiste über offenen Blättern.
- 1.97.580 (17.12.2026): Vorgang-Blatt – Titel automatisch und kurz, „Erledigt melden“ schwebend mit Kontur, Baustelle-Zeile, Kunde → zurück ins Blatt; runde Knöpfe mit Kontur (auch Startseite).
- 1.97.581 (17.12.2026): Vorgang-Blatt – „Erledigt melden“ schwebt fest knapp über dem Home-Balken.
- 1.97.582 (17.12.2026): Kontur nur bei Schwebendem (Blätter, Dock, schwebende Knöpfe, Menüs, Hinweisleiste); Gruppen, Karten, Pillen und Knöpfe nur gefüllt; runde Knöpfe mit Ton statt Rahmen.
- 1.97.583 (17.12.2026): iPhone – Filtern und Sortieren als Irrgang-Blatt (alle Listen); Aufträge: Darstellung Liste/Heute als Karte im Filter-Blatt, Ansicht-Knopf am Handy entfernt.
- 1.97.584 (17.12.2026): Pinnwand zeigt den Ersteller als „M. Pevec“ (persKurz).
- 1.97.585 (17.12.2026): Kundenseite am iPhone neu (Variante A wie Apple-Kontakte): Kopf, vier Aktionen, Gruppen Kontakt/Adresse mit Karte/Ansprechpartner/Bereiche/Notiz; Bereiche als eigene Seiten (nav.teil).
- 1.97.586 (17.12.2026): Kundenseite iPhone – Name nicht doppelt (Kopfzeile „Kunde“), Anlagen öffnen direkt, Bereich-Symbole einfarbig.
- 1.97.587 (17.12.2026): Kundenseite iPhone – Bereiche (Baustellen/Prüfungen, Standorte, Dokumente, Verteiler) öffnen als Irrgang-Blatt (kdBlattAuf).
- 1.97.588 (17.12.2026): Kundenseite iPhone – Ansprechpartner: Hinzufügen als Zeile in der Gruppe, Symbole und Hörer in einer Flucht mit Bereichen.
- 1.97.589 (17.12.2026): Kundenseite iPhone – Anlagen als drei Zeilen (Maschinen mit fälligen Prüfungen, Verteiler, Gebäude), öffnen die Anlagen-Seite im passenden Reiter.
- 1.97.590 (17.12.2026): Kundenseite iPhone – Maschinen, Verteiler und Gebäude öffnen als Blatt (je Standort gruppiert, fällige Prüfungen markiert).
- 1.97.591 (17.12.2026): Gebäude-Blatt – „Bauteil A“, eigener Name und Anzahl Maschinen/Verteiler darunter.
- 1.97.592 (17.12.2026): iPhone-Blätter ohne Eingabefeld wachsen beim Hochziehen am Griff mit und rasten oben ein (bl-voll).
- 1.97.593 (17.12.2026): Kundenseite iPhone – Logo als Kundenbild (r.logo), Notiz direkt bearbeitbar mit „wer · wann“, Karte ruhig ohne Knöpfe (Antippen öffnet Karten).
- 1.97.594 (17.12.2026): Kundenlogo: Auswahl am iPhone repariert; Zuschneiden mit Kreis-Maske, Zoom (auch kleiner, weißer Grund) und Vorschau wie beim Profilbild (pzOeffnen mit Optionen), am iPhone als Irrgang-Blatt.
- 1.97.595 (17.12.2026): Kundenlogo – Kamera-Knopf wie beim Profilbild, nicht mehr abgeschnitten; kein heller Rand mehr ums Logo.
- 1.97.596 (17.12.2026): Kundenlogo überall statt Symbol (kdSym): Kundenlisten aller Apps, Kundenauswahl, Baustelle-Kacheln, Verteiler-Übersicht, Aufnahme.
- 1.97.597 (17.12.2026): Kontakte – Reiter Kunden mit Umschalter „Kunden · Kontakte“; Kontakte (EDV, Hersteller-Support …) liegen bei den Kunden mit art:"kontakt", zählen in keiner App als Kunde (live("kunden") filtert, live("kontakte") liefert).
- 1.97.598: Reiter „Kontakte“ – Kunden und Kontakte in einer Liste, Umschalter weg, „+ Neu“ mit Auswahl Kunde/Kontakt (Max 17.12.2026).
- 1.97.599: Kundenverlauf (Anrufe, Notizen, Aufträge, Prüfungen, Dokumente) und Erinnerungen beim Kunden – Grundstein CRM (Max 17.12.2026).
- 1.97.600: Kunden-Merkmale im Hintergrund (aus den Daten abgeleitet, nur Filter/Suche, Labor-Schalter) (Max 17.12.2026).
- 1.97.601: Neue Kundenseite auch auf Samsung – Bereiche öffnen dort als eigene Seite statt Blatt (Max 17.12.2026).
- 1.97.602: Erinnerungen in „Für dich“, Kundenlogo in „Zuletzt geöffnet“, Standorte mit eigenem Symbol (Max 17.12.2026).
- 1.97.603: Einstellungen am iPhone wie Apple-Einstellungen (Variante B, Max 17.12.2026).
- 1.97.604: Konto-Zeile in den iPhone-Einstellungen zurück, Profil öffnet am iPhone als Blatt (Max 17.12.2026).
- 1.97.605: iPhone-Einstellungen mit derselben Suchleiste und Gruppenfarbe wie der Rest der App (Max 17.12.2026).
- 1.97.606: Einstellungen unten: Neu in der App (aus docs/neu.md), Wie weit sind die Apps?, Impressum/Datenschutz an der Versionskarte (Max 17.12.2026).
- 1.97.607: Neu in der App und Wie weit sind die Apps als Blatt mit Zeitleiste wie Claude, Einträge antippbar (Max 17.12.2026).
- 1.97.608: neu.md Pflicht bei jeder Version (Build bricht sonst ab), Behoben-Einträge mit grünem Punkt (Max 17.12.2026).
- 1.97.609: wichtige behobene Fehler seit 15.12. in neu.md nachgetragen (Max 17.12.2026).
- 1.97.610: Wünsche und Feedback als Blatt (Kacheln, Daumen hoch/runter, Schreib-Blatt, Danke mit grünem Daumen) (Max 17.12.2026).
- 1.97.611: Fahrplan „Was als Nächstes kommt“ aus Wünschen (Geplant/In Arbeit) statt „Wie weit sind die Apps?“ (Max 17.12.2026).
- 1.97.612: iPhone-Einstellungen: Synchronisierung als Leiste + Blatt mit Fortschritt, Benachrichtigungen einzeilig (Max 17.12.2026).
- 1.97.613: Kalender am iPhone wie Apple (Variante A) (Max 17.12.2026).
- 1.97.614: Benachrichtigungen am iPhone als Postfach mit Wischen (Anheften/Archivieren/Löschen) (Max 17.12.2026).
- 1.97.615: Kontaktliste am iPhone in grauen Gruppen (Variante B) (Max 17.12.2026).
- 1.97.616: Messgeräte am iPhone in grauen Gruppen mit Plaketten (Max 17.12.2026).
- 1.97.617: Messgerät am iPhone als Blatt (Bearbeiten A / Ansicht B, Beschreibung statt Notiz) (Max 17.12.2026).
- 1.97.618: Bibliothek am iPhone – Überschriften klein und grau, Ordner unverändert (Max 17.12.2026).
- 1.97.619: weicher Kopf-Auslauf auf allen Seiten, Kontakt-Symbol Männchen (Max 17.12.2026).
- 1.97.620: Bibliothek am iPhone – Ordnername im Kopf, + unten, Filter als Blatt, Menüauswahl grau (Max 17.12.2026).
- 1.97.621: Bibliothek am iPhone – Liste in grauen Gruppen, Kacheln zwei pro Reihe (Max 17.12.2026).
- 1.97.622: Produkte am iPhone als Blatt, Wallbox-Bild (Max 17.12.2026).
- 1.97.623: Wallbox-Bild ganz sichtbar, Alle löschen nicht rot, Produkt-Blatt auch nach Anlegen und in Baustelle (Max 17.12.2026).
- 1.97.624: Baustelle am iPhone wie die Übersicht (Kunden, Aufträge, Bibliothek, Produkte, graue Überschriften) (Max 17.12.2026).
- 1.97.625: Baustelle am iPhone – Startseite, Notizen, Material angeglichen (Max 17.12.2026).
- 1.97.626: Telefon-Arten erweitert + eigene Bezeichnung, App-Menü statt select (Max 17.12.2026).
- 1.97.627: Elektro Irrgang als eigener Kunde ohne Kundennummer (Max 17.12.2026).
- 1.97.628: Kontaktliste einheitlich (Kunden/Kontakte gleiche Zeile), Samsung wie iPhone (Max 18.12.2026).
- 1.97.629: Standort-Nadel Irrgang-Rot mit weißem Rand, hell/dunkel gleich (Max 18.12.2026).
- 1.97.630: Umgebung beim Kunden – In der Nähe (Blatt/ausklappbar), weite Suche, runde Symbole, Karten offline (Max 18.12.2026).
- 1.97.631: Karte am iPhone sichtbar und bedienbar, Knöpfe im Blatt, Kopf springt bei Blättern nicht mehr (Max 18.12.2026).
- 1.97.632: Blätter am iPhone oben 10 px unter der Statusleiste statt 44 (Max 18.12.2026).
- 1.97.633 (18.12.2026): Irrgang-Blätter am iPhone an Apple angeglichen (Ränder 20 px, kein Griff bei vollen Blättern, Apple-Farben hell/dunkel).
- 1.97.634 (18.12.2026): 1.97.633 zurückgenommen – Max wollte nur die Höhe (1.97.632), nicht Ränder/Griff/Farben.
- Seit 1.97.707 (18.12.2026, Max: „Elio soll es durcharbeiten“, „so schnell wie möglich abarbeitbar“): kein „Das war alles“ mehr – nach dem Verteilerfoto fragt Elio nur
  „Legende fotografieren / Keine Legende“, danach laufen die Rückfragen von selbst („Rückfrage x von n“, `veNr`/`veRest`), viele Stromkreise ohne Bezeichnung als EINE Frage
  (Unbekannt lassen / Jetzt durchgehen / Alle Reserve). Fortschrittsbalken Fotos · Legende · Rückfragen · Prüfen (`veStufe`). Am Ende Geräteliste mit Artikel (`veListe`,
  Produkte automatisch über `veTeil` aus Materialliste/Katalog, Punkt grün = sicher, Ring = prüfen) statt nur Zeichnung, Knopf „Verteiler anlegen“.
- iPhone (Max): im Chat nur eine kleine Karte (`elioVtMini`), gearbeitet wird im echten Irrgang-Blatt (`elioVtBlattMalen` über blattStart/blattErsetzen, Marker `.evt-bmark`,
  liegt über der Elio-Seite). Zugewischt → Karte „Öffnen“. Das alte Fragen-Blatt (`elioVtBlattAuf`) ist aus. PC/iPad: Boxen im Chat.
- Stand wird mit dem Chat gespeichert (`k.stand` an der letzten Karte: Entwurf, Schritt, kleine Fotos via `veKlein`) und mit dem Chat abgeglichen → „Weiter“ setzt die
  Aufnahme in jeder App fort (`veFortsetzen`, Übersicht über den Rahmen `vtStart(...,stand)`). Nach dem Anlegen: „Verteiler öffnen“.
- Seit 1.97.709: `reihen_unklar` im KI-Entwurf (Reihen, deren Aufbau Elio nicht sicher erkennt) → erste Rückfrage „Reihe n fotografieren / Stimmt so / Später“ (`veReiheUnklar`, `VE.reiheGefragt`), Detailfoto trägt nur diese Reihe neu ein (Max: lieber fragen als 3-polig raten).
