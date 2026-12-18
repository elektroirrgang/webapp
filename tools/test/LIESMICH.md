# Test-Werkzeuge

Damit nicht jeder Thread seine Tests neu bauen muss. Alles läuft mit dem vorinstallierten Playwright/Chromium.

| Datei | Wofür |
|---|---|
| `hilfe.cjs` | `oeffne({pfad, theme, geraet, rolle, claude, localStorage, zeit})` – App direkt aus dem Repo, ohne Anmeldung, Claude-API nachgebildet. Liefert `page`, `anfragen` (was an die KI ging), `fehler` (Seitenfehler). `bild(page, datei, clip)` für Screenshots. |
| `ansichten.cjs <ordner>` | Standard-Screenshots von Elio: PC (Start, Einstellungen, Chat, Seitenbereich, alle Werkzeuge, Browser, /-Menü), iPhone und iPad – hell und dunkel. |
| `bildvergleich.py <vorher> <nachher> [--bilder <ordner>]` | Pixelvergleich gleichnamiger Bilder; mit `--bilder` werden Abweichungen nebeneinander gespeichert. |
| `basis.sh [ordner] [ref]` | Baut origin/main (oder einen anderen Stand) in einen eigenen Ordner – als „vorher“. |
| `live.sh` | Nach dem Mergen: wartet, bis GitHub Pages den neuesten main-Stand veröffentlicht hat (ohne die Live-Seite abzurufen). |

## Umbau ohne sichtbare Änderung prüfen

```bash
bash tools/test/basis.sh /tmp/basis
WURZEL=/tmp/basis node tools/test/ansichten.cjs /tmp/vorher
python3 tools/build.py && node tools/test/ansichten.cjs /tmp/nachher
python3 tools/test/bildvergleich.py /tmp/vorher /tmp/nachher --bilder /tmp/abweichungen
```

## Elio mit nachgebildeter KI

```js
const T=require('./tools/test/hilfe.cjs');
const {browser,page,anfragen}=await T.oeffne({pfad:'/uebersicht/?elio=1', claude:[
  {stop_reason:'tool_use',content:[{type:'tool_use',id:'t1',name:'ausgabe_erstellen',input:{art:'tabelle',titel:'Test',zeilen:[['A','B'],['1','2']]}}]},
  'Fertig.' ]});           // Text = einfache Antwort; Objekt = komplette API-Antwort; oder Funktion (anfrage, nr) => Antwort
await page.fill('#elio-ein','Mach eine Tabelle'); await page.press('#elio-ein','Enter'); await page.waitForTimeout(3000);
console.log(anfragen[0].tools.map(t=>t.name));   // was Elio an die KI geschickt hat
await browser.close();
```

Rolle Mitarbeiter testen: `rolle:'Mitarbeiter', nutzer:'test.monteur@elektro-irrgang.de'`. Mobil: `geraet:'iphone'` (wie die installierte iPhone-App: 390×844, iOS-Regeln, Statusleiste/Home-Balken nachgebildet, Apple-Dock; `ios:false` schaltet das ab, `geraet:'iphone_safari'` = altes Verhalten), Pfad `/uebersicht/`, dann `[data-elio="auf"]` anklicken.

GenUI (interaktive Ansichten im Chat): `node tools/test/genui.cjs [bilder-ordner]` – Abnahmetests, Beispiele in `tools/test/genui/`, Doku `docs/elio-genui.md`.

Datei-Symbole (Entwicklerseite im Labor): `node tools/test/dateisymbole.cjs [bilder-ordner]` – Abnahmetest (KNX ändern, Hell/Dunkel, Neuladen, Export/Import, Elio bleibt Bestand).
Konverter (Elio): `node tools/test/konverter.cjs [bilder-ordner]` – Umwandlungen im Browser, Skripte aus HTML laufen nicht, PDF → Excel über Elio im Hintergrund (nichts im Chat), „Elio fragen“, „Zum Chat hinzufügen“, Hell/Dunkel.
