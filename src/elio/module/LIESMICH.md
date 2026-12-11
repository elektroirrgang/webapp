# Elio-Module (Werkzeuge im Seitenbereich)

Jedes Werkzeug im Seitenbereich ist ein Modul: `<name>.js` für den Code und `<name>.css` für den Stil.
`tools/build.py` setzt alle `*.js` dieses Ordners automatisch am Platzhalter `/*ELIO_MODULE*/` in `src/elio.js` ein
und alle `*.css` am Platzhalter `ELIO_MODULE_CSS` im Kern-Stil. Dadurch laufen sie im selben Gültigkeitsbereich wie der Kern.
Die Module werden dort eingesetzt, bevor Elio seine Werkzeugliste baut. Beim Laden selbst darf ein Modul nur `elioModul({…})`
aufrufen und eigene Konstanten anlegen – alles andere gehört in Funktionen.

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
| `datei` | optional: angehängte Dateien öffnen: `{titel, ic, text, kann:d=>bool, oeffnen:d=>…}` – zeigt im Datei-Reiter den Knopf (Tabelle: CSV/Excel → „Bearbeiten“) |
| `vorAenderung(x)` | optional: bevor Elio den Inhalt ersetzt |
| `elio.wofuer` | Satzteil für Elio, wofür die Art gedacht ist |
| `elio.liste` | Mehrzahl im Systemtext („Tabellen“) |
| `elio.felder` | JSON-Schema-Felder für `ausgabe_erstellen`/`ausgabe_aendern` |
| `elio.felderAendern` | optional: Felder nur für `ausgabe_aendern` (z. B. `zeilen_anhaengen`) |
| `elio.aus(inp, alt)` | macht aus Elios Eingabe den gespeicherten Inhalt |
| `elio.hat(inp)` | hat Elio einen neuen Inhalt für diese Art geschickt? |
| `elio.nachtrag(x, inp)` | optional: Teiländerung, wenn `hat` nein sagt. Bekommt eine Kopie, darf sie ändern; `{fehler:"…"}` zurückgeben, wenn etwas nicht passt (geht an Elio, nichts wird gespeichert) |
| `elio.teil` | optional: Satzteil für Elio, welche Teil-Felder es gibt (z. B. „Tabelle mit zellen …“) – steht in der Beschreibung von `ausgabe_aendern` |
| `elio.kurz(x)` | aktueller Stand als Text für Elios Systemtext |

## Felder für einen eigenen Reitertyp (Browser)

`ausgabe: false`, optional `sichtbar:()=>true|false` (z. B. nur für Azubis), und `reiter:{ typ, neu, farbe, plus(), html(r), nach(akt), aktiviert(r), laden(r), aktionen:{name:t=>…} }`.
`aktiviert` läuft beim Klick auf den Reiter (Browser: Chrome-Fenster auf die Seite stellen und andocken).
`neu` ist die `data-elio`-Aktion zum Öffnen, `laden` baut den Reiter nach dem Neuladen wieder auf.

## Neues Werkzeug anlegen

1. `src/elio/module/<name>.js` (und bei Bedarf `<name>.css`) anlegen und am Ende `elioModul({…})` aufrufen.
2. `python3 tools/build.py`.

Fertig. Menüs, Reiter, „/“-Befehle und Elios Werkzeuge kennen das neue Modul dann von selbst.

## Versionen und Teiländerungen (seit 1.97.262)

- Jede Ausgabe hat `ver` (frühere Stände `{z, von, titel, inhalt}`, höchstens 20 bzw. 1,5 MB) und `von` („elio“, „hand“,
  „wieder“) für den aktuellen Stand. Eine neue Version entsteht vor jeder Änderung durch Elio und bei Änderungen von Hand,
  wenn der Stand vorher nicht von Hand war oder seit 15 Minuten läuft. Module müssen dafür nichts tun – sie rufen wie
  bisher `elioAusSpeichern(x)`.
- Elio ändert nur Teile: Dokument `ersetzen` (alt → neu, nur die betroffenen Absätze werden neu gebaut),
  Tabelle `zellen`, Whiteboard `elemente_hinzufuegen` / `elemente_aendern` / `elemente_entfernen`.

## Tabelle: Rechenkern austauschbar (1.97.264)

`tabelle.js` rechnet nie selbst mit einer Bibliothek, sondern nur über `ELIO_RK` aus `tabelle-kern.js`:
`laden()`, `bereit()`, `mappe(inhalt)` → `{text, typ, wert, setzen, rechne, xlsx, frei}` (Blatt, Zeile, Spalte ab 0; nur für
Zellen mit Eingabe) und `ausXlsx(bytes, titel)` → `{blaetter, namen, gekuerzt}`. Ein anderer Kern (z. B. später auf dem
Firmenserver) ersetzt nur diese Datei. Solange der Kern lädt oder fehlt, rechnet `elioTbWerte` (kleiner eigener Rechner).

