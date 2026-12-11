# Elio-Module (Werkzeuge im Seitenbereich)

Jedes Werkzeug im Seitenbereich ist ein Modul: `<name>.js` für den Code und `<name>.css` für den Stil.
`tools/build.py` setzt die Dateien an ihrem Platzhalter in `src/elio.js` (`/*ELIO_MODUL:<name>*/`)
bzw. in `src/elio/kern.css` (`ELIO_MODUL_CSS`) ein. Dadurch laufen sie im selben Gültigkeitsbereich wie der Kern.

Am Ende der Datei meldet sich das Modul mit `elioModul({…})` an. Der Kern fragt dann nur noch die Module, um
- die Menüs „Etwas Neues erstellen“, „+ › Erstellen“ und „/“ aufzubauen,
- die Reiter mit Symbol und Farbe zu zeigen,
- die Werkzeugleiste unten mit ihren Klappmenüs zu bedienen,
- die Knöpfe oben (Export) zu verteilen,
- Elio die Werkzeuge `ausgabe_erstellen` und `ausgabe_aendern` samt Feldern zu beschreiben.

## Felder für ein Ausgabe-Werkzeug (Dokument, Tabelle, Daten, Whiteboard)

| Feld | Bedeutung |
|---|---|
| `art` | Schlüssel, unter dem die Ausgabe gespeichert wird (z. B. `"tabelle"`) |
| `reihe` | Reihenfolge in den Menüs (10, 20, 30 …) |
| `ausgabe: true` | speicherbare Ausgabe, wird abgeglichen |
| `name`, `mehrzahl` | Anzeige („Tabelle“, „Tabellen“ für die Filter in „Artefakte“) |
| `farbe`, `glyph` | Kachelfarbe und SVG-Pfad (20×20) |
| `slash` | Einträge fürs „/“-Menü: `[{reihe, eintrag:()=>[Befehl, Name, Beschreibung, Symbol, Aktion, Suchwörter]}]` |
| `leer()` | Inhalt einer neuen, leeren Ausgabe |
| `html(r)` | Ansicht im Reiter (Kopf mit `elioAusKopf`, Leiste mit `elioPille`) |
| `nach(r)` | nach dem Einsetzen: Ereignisse anhängen, zeichnen |
| `abbau()` | optional: aufräumen, wenn der Reiter verlassen wird |
| `menues` | Klappmenüs der Werkzeugleiste: `{schlüssel:()=>html}`; Bausteine `elioMenuPunkt`, `elioFarbwahl` |
| `befehl(r,p,v)` | Klick auf einen Knopf mit `data-p`/`data-v` in der Werkzeugleiste |
| `aktionen` | Knöpfe mit `data-elio="…"` oben im Reiter: `{dkpdf:r=>…}` |
| `vorAenderung(x)` | optional: bevor Elio den Inhalt ersetzt |
| `elio.wofuer` | Satzteil für Elio, wofür die Art gedacht ist |
| `elio.liste` | Mehrzahl im Systemtext („Tabellen“) |
| `elio.felder` | JSON-Schema-Felder für `ausgabe_erstellen`/`ausgabe_aendern` |
| `elio.felderAendern` | optional: Felder nur für `ausgabe_aendern` (z. B. `zeilen_anhaengen`) |
| `elio.aus(inp, alt)` | macht aus Elios Eingabe den gespeicherten Inhalt |
| `elio.hat(inp)` | hat Elio einen neuen Inhalt für diese Art geschickt? |
| `elio.nachtrag(x, inp)` | optional: Teiländerung, wenn `hat` nein sagt |
| `elio.kurz(x)` | aktueller Stand als Text für Elios Systemtext |

## Felder für einen eigenen Reitertyp (Browser)

`ausgabe: false` und `reiter:{ typ, neu, farbe, plus(), html(r), nach(akt), laden(r), aktionen:{name:t=>…} }`.
`neu` ist die `data-elio`-Aktion zum Öffnen, `laden` baut den Reiter nach dem Neuladen wieder auf.

## Neues Werkzeug anlegen

1. `src/elio/module/<name>.js` und `<name>.css` anlegen und am Ende `elioModul({…})` aufrufen.
2. In `src/elio.js` den Platzhalter `/*ELIO_MODUL:<name>*/` neben die anderen setzen und in `src/elio/kern.css` den Namen beim Platzhalter `ELIO_MODUL_CSS` ergänzen.
3. `python3 tools/build.py`.

Fertig. Menüs, Reiter, „/“-Befehle und Elios Werkzeuge kennen das neue Modul dann von selbst.
