# Elio GenUI – interaktive Ansichten im Chat

Stand 13.12.2026, Version 1.97.353. Grundlage: Entwicklungspaket „Elio GenUI“ (CLAUDE_AUFTRAG.md, Schema 1.0, Beispiele 01–05, Abnahmefälle).

## Was es macht

Elio kann in einer Antwort eine bedienbare Oberfläche zeigen, z. B. Lichtszenen mit Leuchten und Reglern, einen Drehstromrechner,
eine Checkliste oder eine Tabelle. Die Oberfläche läuft nur im Browser. Sie schaltet keine Geräte, speichert nichts auf einem Server
und fragt beim Bedienen die KI nicht erneut.

## Entscheidung (ADR)

- **Eigene kleine Engine in Vanilla-JS statt A2UI.** Die Apps haben kein React und keinen eigenen Server. A2UI würde einen Renderer
  und Transport mitbringen, die wir nicht brauchen. Unser Vertrag ist das Schema 1.0 aus dem Paket, mit drei Erweiterungen (siehe unten).
- **Transport im Text.** Elio schreibt einen Block ` ```elio-ui ` mit JSON in seine normale Antwort. So bleiben Text und Oberfläche
  in einer Nachricht, das bestehende Schreiben (Streaming), Speichern, Abgleichen (SharePoint) und Kopieren funktionieren unverändert.
  Markdown-Antworten ohne diesen Block sehen genauso aus wie vorher.
- **Erst prüfen, dann zeigen.** Solange der Block noch geschrieben wird, steht dort „Interaktive Ansicht wird aufgebaut …“.
  Bedienbar wird nur ein vollständiger, geprüfter Block. Ist er ungültig, erscheint ein Hinweis mit Gründen; der Text bleibt.
- **Keine Serveraktionen.** Es gibt (noch) keinen Server mit Rechten, Bestätigung und Protokoll. Knöpfe mit `type: "server"`
  werden angezeigt, sind aber gesperrt („noch nicht verfügbar“) und lösen keine Anfrage aus. Das kommt mit dem Umbau (Laravel/nexilo).

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/elio/module/genui.js` | Prüfung, Bausteine, Fachfunktionen, Zustand, Darstellung, Regel für den Systemtext (`ELIO_GU_REGEL`) |
| `src/elio/module/genui.css` | Stil (Tonflächen, keine Rahmen, Status als Punkt, hell/dunkel) |
| `src/elio.js` | 6 kleine Haken: Block ` ```elio-ui ` in `elioAbsatz`, Regel im Systemtext, Block beim Schreiben am Stück, Element beim Abgleich behalten, `gu` in Chat speichern/laden, Kopieren ohne JSON |
| `tools/test/genui.cjs` | automatische Abnahmetests (43 Prüfungen) |
| `tools/test/genui/*.json` | Beispiele 01–05 aus dem Paket als JSON, 06 Lichtszenen (Vorschlag), 07 Lichtszenen (zum Ausprobieren) |

Ablauf: `elioAbsatz` → `elioGenUI(code, offen)` → `guPruefen` (Aufbau, Grenzen, Bezüge) → `guHTML` mit Anfangszustand →
beim Einsetzen holt `guBinden` den gespeicherten Zustand aus der Nachricht (`m.gu[blockId]`) → Bedienen ändert über `guSetze`
(atomar geprüft) den Zustand, `guSync` passt die Anzeige an, `guMerke` speichert den Chat nach 0,5 s.

## Vertrag

Ganze Nachricht nach Schema 1.0 (`{schemaVersion:"1.0", messageId, parts:[…]}`) oder Kurzform: ein UI-Teil
`{blockId, initialState, derived, root}` (type/id werden ergänzt). Bausteine: Card, Row, Column, Text, Metric, NumberInput, Slider,
Select, Button, Table, Checklist – Eigenschaften genau wie im Schema. **Irrgang-Erweiterung:** `Tabs` (wie Select, als Reiter),
`Toggle` (Schalter, ja/nein), `Lamp` (Leuchte mit Schein; `stateKey` ja/nein, `brightness` und `temperature` als Bindung, optional).
Seit 1.97.353 außerdem `LightScenes` (Vorbild ChatGPT): `{room, stateKey, lights:[{id,name,short?}], scenes:[{id,label,lights:{<id>:{level 0–100, kelvin 2000–6500}}}], editable?, note?}`
– Szenen-Chips, Titel „Szene – Raum“, Spot-Kacheln mit Lichtringen (Stärke nach Helligkeit, Farbe nach Kelvin), Liste mit Balken.
Ohne `editable` nur ansehen und Szenen umschalten; mit `editable:true` öffnet ein Tipp auf die Zeile Regler für Helligkeit und Farbtemperatur,
ein Tipp auf die Kachel schaltet aus/an. Die Werte je Szene und Leuchte sind eigene Zustandswerte (`<nodeId>.<szene>.<leuchte>.l|k`), höchstens 6 Szenen, 12 Leuchten, 48 Kombinationen.

**Vorschlag oder Ausprobieren:** Elio entscheidet nach der Absicht. „Leg fest“, „was schlägst du vor“ → Ergebnis ohne Regler.
„Ich will selbst einstellen“, „Rechner“, „was wäre, wenn“ → mit Reglern. Unklar → Vorschlag, im Text Angebot zum Ausprobieren. Einfache Fragen → keine Ansicht.

Zustand je Block: Schlüssel = `blockId` (bei gleicher blockId in einer Nachricht `blockId#1` …), gespeichert in der Nachricht (`gu`),
also mit dem Chat lokal und im SharePoint-Abgleich. Neu laden stellt den Zustand her, Aktionen werden dabei nicht erneut ausgeführt.

Änderungen werden atomar geprüft: Name muss in `initialState` stehen, Typ wie im Anfangswert, Zahl innerhalb min–max aller Regler/Felder
mit diesem Namen, bei Select/Tabs einer der Werte. Sonst bleibt der alte Zustand und es erscheint kurz „Änderung abgelehnt: …“.

Grenzen: 100 Bausteine je Block, 12 Ebenen, 64 Zustandswerte, 20 abgeleitete Werte, 100 Tabellenzeilen, 128 KiB, 8 Teile.
Namen: `^(?!__proto__$|constructor$|prototype$)[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$`.

## Fachfunktionen

| Name | Argumente | Ergebnis |
|---|---|---|
| `electrical.threePhaseCurrent.v1` | powerKw, voltageV, powerFactor | I = P·1000 / (√3·U·cos φ) in A |
| `electrical.singlePhaseCurrent.v1` | powerKw, voltageV, powerFactor | I = P·1000 / (U·cos φ) in A |
| `electrical.voltageDropPercent.v1` | powerKw, voltageV, powerFactor, lengthM, crossSectionMm2, phases (1/3), conductivity | ΔU in % (1~: 2·l·I·cos φ/(κ·A), 3~: √3·l·I·cos φ/(κ·A)), ohne Blindanteil |

Ungültige Eingaben (U ≤ 0, cos φ ≤ 0 oder > 1, A ≤ 0 …) → kein Wert, Anzeige „–“ mit „Mit diesen Werten nicht berechenbar“.
Beispiel: 11 kW / 400 V / 0,95 → 16,7136 A; 22 kW → 33,4255 A (Anzeige mit 2 Stellen: 33,43; das Paket nennt 33,42 ± 0,01).

## Erweitern

- **Baustein:** in `GU_TYP` eintragen (`{p:{name:[art,pflicht]}, k:1 wenn Kinder}`), in `guHTML` zeichnen, in `guSync` aktualisieren,
  ggf. Bezug in `guPruefUI` (welcher Zustandstyp), Stil in `genui.css`, eine Zeile in `ELIO_GU_REGEL`, Test in `genui.cjs`.
- **Fachfunktion:** in `GU_FN` mit Versionsnummer (`….v1`), `args`-Liste und reiner Funktion `f`, die bei ungültigen Werten `null` gibt.
  Nie eine bestehende Version ändern – neue Version anlegen. In `ELIO_GU_REGEL` nennen, Test ergänzen.
- **Serveraktion (später):** braucht einen Server mit Anmeldung, Rechteprüfung, Bestätigungstoken, Idempotenzschlüssel und Protokoll.
  Bis dahin bleibt `type: "server"` gesperrt. Kein Aufruf freier URLs aus der Oberfläche.

## Tests

`node tools/test/genui.cjs [ordner-für-bilder]` – deckt ab: render-fixtures, local-scene, current-default/update, invalid-current,
isolated-state, reload, unknown-component, dangling-binding, duplicate-node, invalid-state-update (999 / nicht deklariert),
script-in-text, unknown-action, Serverknopf gesperrt ohne Netzaufruf, text-regression, Katalog im Systemtext, keine Seitenfehler.
Bilder: PC und Samsung (Android) hell/dunkel geprüft.

Nicht abgedeckt (kein Server): unauthorized-action, write-confirmation, write-idempotency – die Aktionen sind gesperrt.
invalid-stream: Elio bekommt die Antwort vollständig und tippt sie nur nach; ein halber Block wird nie bedienbar.

## Offene Grenzen

- Elio sieht den eingestellten Zustand nicht automatisch, wenn danach weiter gefragt wird.
- Nur lokale Simulation; echte Geräte (KNX, Home Assistant) bräuchten eine registrierte, freigegebene Aktion.
- Qualität der Oberflächen hängt vom Modell ab; ungültige Beschreibungen zeigen den Hinweis statt einer Ansicht.

## 30 Praxisbeispiele (1.97.355)

Grundlage: Paket „Elio_GenUI_30_Praxisbeispiele“ (Referenz-YAML + Offline-Demo). Umgesetzt als **wiederverwendbare Bausteine**, nicht als 30 Seiten:

| Beispiele | Bausteine / Funktionen |
|---|---|
| 01, 10, 24 | `LightPreview` (Lichtkegel), `logic.select.v1`, `automation.presence.v1` |
| 02 | `LightScenes` ohne `editable` (feste Werte, nur umschalten) |
| 03, 05, 06, 09 | `Steps` mit `graph` (Knoten/Kanten, aktive Knoten je Schritt, Kennwerte) |
| 04, 12–18, 20–22 | Regler/Auswahl + registrierte Funktionen (`electrical.voltageDrop.v1`, `.ohm`, `.powerTriangle`, `.motor`, `.resistors`, `.wireResistance`, `energy.heatPump`, `.cost`, `.battery`, `lighting.illuminance`) + `Metric`, `Schematic` |
| 07, 08, 25 | `Schematic` (twoWay, impulse, shutter), Aktion `update` (toggle/add), `logic.twoWay.v1` |
| 11, 19, 29 | `Schematic` energyFlow, `Bars`, `BarChart`, `energy.flow.v1`, `electrical.phaseBalance.v1`, `energy.loadProfile.v1` |
| 23 | `Schematic` roomGrid, `lighting.grid.v1` |
| 26 | `QuantityTable` (Mengen änderbar, Summen von der App gerechnet) |
| 27 | `Checklist` mit Fortschritt |
| 28 | `Table` mit `filter` (Chips) |
| 30 | `DecisionTree` (Weg als Zustand „start>scope>single“, Zurück/Neu starten) |

Funktionen haben jetzt typisierte Argumente (Zahl, Text, ja/nein, Zahlenliste) und können mehrere Ergebnisse liefern (`output`).
Schaubilder zeichnet nur die App aus festen Vorlagen (SVG), Werte werden eingesetzt und maskiert; das Modell liefert kein SVG/HTML.
Handy: Schaubilder passen immer in die Kartenbreite und werden dafür verkleinert (Max 13.12.2026, wie bei ChatGPT) – kein seitliches Wischen; die Schrift ist dann kleiner.

Abnahme: `node tools/test/genui_praxis.cjs [bilder] [pc|samsung] [light|dark]` – alle 30 als Elio-Antwort, gültig, Sollwerte der Rechner
(± 0,006), Bedienen (Schritt, Entscheidung, Menge, Filter, Abhaken, Impuls), Szenen ohne Regler, keine Modellanfrage durchs Bedienen, keine Seitenfehler (62 Prüfungen).
Umwandlung der Referenz-YAML: `python3 tools/test/genui/praxis_umwandeln.py <examples-ordner>` → `tools/test/genui/praxis/NN.json`.

Offen: Kanten-Beschriftungen in Schaubildern können sich bei dichten Graphen überlappen; Desktop-Ansicht „Groß öffnen“ im Seitenbereich (Entscheidung Max);
fachliche Abnahme der Formeln/Annahmen durch eine Elektrofachkraft; neue, freie Prompts mit echtem Claude noch nicht getestet.
