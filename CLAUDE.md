# Irrgang-Web-Apps – Anleitung für Claude

Dieses Repo enthält die internen Web-Apps von Elektro Irrgang (Waldbröl, Inh. Joachim Irrgang), live unter
https://webapp.elektro-irrgang.de. Entwickelt von Max (Maximillian Pevec, Azubi Elektroniker). Lies diese Datei
vor jeder Arbeit. Für Elio zusätzlich `docs/elio.md`, für die Gestaltung `STIL.md`.

## So arbeitest du mit Max

- **Immer Deutsch.** Umlaute nie ersetzen (ä/ö/ü/ß bleiben – auch in Dateinamen, Exporten, Code-Texten).
- **Nur genau das ändern, was Max nennt.** Nicht nebenbei den Rest umbauen.
- **Selbst mergen und live stellen** – nie fragen, ob gemergt werden darf. Danach **genau EINE Meldung, wenn es wirklich
  live ist** (Version nennen). Keine Zwischenmeldungen wie „läuft“. Erst „fertig“ sagen, wenn es live ist.
- **Gestaltungsfragen mit Bildern:** Vorschläge als Screenshot zeigen (IST und Varianten nebeneinander), Max entscheidet.
  Bewertungen als Vorschlag formulieren, nicht als Urteil.
- **„Wie in der Übersicht“ heißt 1:1 aus dem vorhandenen Übersicht-Code übernehmen** – nicht nachbauen, keine eigene Variante.
- Ehrlich und konkret, Annahmen nennen, bei Unklarheit fragen statt raten. Wenn Max selbst etwas tun muss: immer nur
  EINEN Schritt geben und auf sein Okay warten.
- Rechenwege (Elektrotechnik) mit ungerundeten Zwischenergebnissen.
- Versionen bleiben unter 2.0.0 (1.97.x …) – 2.0.0 nur mit Max' ausdrücklicher Freigabe.

## Gestaltung (Kurzfassung, Details in STIL.md)

- Google M3 mit Apple-Bedienlogik. Gefüllte Flächen statt feiner Rahmen/Outlines. **Kontur nur bei Schwebendem** (Max 17.12.2026, seit 1.97.582):
  Blätter, Dock, schwebende Knöpfe (Elio, +, „Erledigt melden“), Menüs, Hinweisleiste. Gruppen, Karten, Pillen, Suchleiste, runde Knöpfe und X/Haken im Blatt nur gefüllt.
- Keine Häkchen als Deko (auch nicht im aktiven Chip/Umschalter), keine nativen `<select>` – immer das App-eigene Menü.
- Farbauswahl am PC immer über den gemeinsamen Farbwähler `farbWahl()` (`src/farbwahl.js`, wie bei Claude), nie `<input type="color">`.
- Datum/Uhrzeit/Monat am PC öffnet automatisch der eigene Datumswähler (`src/datumwahl.js`, Stil wie der Farbwähler) für jedes
  `<input type="date|time|datetime-local|month">` – Klick übernimmt, Uhrzeit als Zifferblatt (Max: Variante B). iPhone/iPad behalten das System-Rad. Kein eigenes Pop-up bauen.
- Auswahl als gefüllte Tonfläche, **nie** rote Unter-/Oberstriche. Status als Punkt oder Ring, nicht als farbige Seitenkante.
- Knöpfe und Symbole in einer Flucht. Unterschiedlich breite Plaketten untereinander: linksbündig.
- „mobil“ = iPad UND Handy, „Desktop“ = PC. Handy im Hochformat gesperrt (Ausnahme: Unterschrift EVSE).
- Wischbare Kartenreihen: erste Karte nie an der Kante. Titel/Namen ohne Schlusspunkt.
- Protokolle/Dokumente: Auftraggeber ganz oben, „Inh. Joachim Irrgang“ oben und in der Fußzeile, keine Seite nur mit Unterschrift.

## Aufbau

| App | Quelltext | Gebaut nach |
|---|---|---|
| Übersicht (Startseite, Kunden, Kalender, Handbuch, Elio …) | `src/start.html` | `uebersicht/index.html` |
| EVSE (Wallbox-Prüfprotokolle) | `src/app.html` | `evse/index.html` |
| Baustelle | `src/baustelle.html` | `baustelle/index.html` |
| Gebäudetechnik (früher E-Check) | `src/echeck.html` | `echeck/index.html` |

- Gemeinsame Bausteine liegen als einzelne Dateien in `src/` (z. B. `kunde.js`, `profil.js`, `felder.css`, `elio.js`)
  und werden von `tools/build.py` in die `index.html` der Apps eingesetzt.
- **Die gebauten Dateien (`uebersicht/`, `evse/`, `baustelle/`, `echeck/`, `elio/app.css`) werden mit eingecheckt.**
  Veröffentlicht wird über GitHub Pages direkt aus `main`.
- Daten liegen auf den Geräten und (mit Microsoft-Anmeldung) im Firmen-SharePoint, nicht auf dem Server.
- Rollen: Chef/Admin, Büro, Mitarbeiter, Entwickler (Max). Alle dürfen bearbeiten; wichtig ist,
  festzuhalten, wer etwas angelegt hat.

## Ausliefern (jede Änderung)

```bash
git fetch -q && git checkout -q -B claude/<thema> origin/main   # immer frisch von main
# … Dateien in src/ ändern (nie die gebauten index.html von Hand) …
echo 1.97.<n+1> > VERSION                                       # Patch hochzählen
# docs/neu.md: oben eine Zeile für die neue Version (Neu … oder „Behoben: …“) – PFLICHT, sonst bricht build.py ab
python3 tools/build.py                                          # baut alle Apps
node --check src/elio.js                                        # wenn Elio geändert
node tools/syntaxcheck.cjs                                      # muss „alle inline-skripte ok“ melden
rm -rf tools/__pycache__
git add -A && git commit -m "…"                                 # mit den Attributionszeilen der Sitzung
git push -u origin claude/<thema>
# PR anlegen und per Squash mergen (gh api …/pulls, dann …/pulls/<nr>/merge mit merge_method=squash)
bash tools/test/live.sh                                         # wartet auf die Veröffentlichung (GitHub Pages) – erst dann Max Bescheid geben
```

- Ein Zweig, der schon per Squash gemergt wurde, macht beim nächsten PR Konflikte: neuen Zweig von `origin/main`
  anlegen, Änderungen per cherry-pick übernehmen, alten PR schließen.

## Testen ohne Anmeldung

**Fertige Werkzeuge in `tools/test/` benutzen (Anleitung `tools/test/LIESMICH.md`), nicht neu bauen:** `hilfe.cjs`
(App aus dem Repo öffnen, KI nachbilden), `ansichten.cjs` + `bildvergleich.py` + `basis.sh` (vorher/nachher-Vergleich),
`live.sh` (Veröffentlichung prüfen – die Live-Seite selbst ist aus manchen Umgebungen gesperrt).

Was `hilfe.cjs` dabei setzt (die Dateien werden per `page.route` auf `http://localhost:8765/**` ausgeliefert):

```js
window.__EVSE_TEST_AUTH__={token:'x',account:{username:'m.pevec@elektro-irrgang.de',name:'Max Pevec',idTokenClaims:{roles:['Entwickler']}}};
window.__EVSE_CONFIG__={sync:false};
```

- Elio als eigene App: `/uebersicht/?elio=1`. Claude-API im Test per Route auf `https://api.anthropic.com/**` nachbilden;
  `localStorage`: `elio_modell='claude'`, `elio_claude_key='x'`, `elio_ruhig='1'` (keine Animationen), `evse_theme`.
- Bei Umbauten ohne sichtbare Änderung: vorher/nachher Screenshots (hell, dunkel, PC, iPhone, iPad) pixelgenau vergleichen.

## Feste Fakten (nicht vergessen)

- **nexilo** (Firma UPBITS, Ansprechpartner Marcel, technisch auch Falk) wird **lokal auf dem Server in der Firma
  installiert**. Nur die KI-Anfragen gehen raus – nach Frankfurt bzw. München, **nie außerhalb Deutschlands**.
- Geplanter Umbau: Web-App-Daten in eine eigene SQL-Datenbank auf dem Firmenserver, Anbindung an SCC (Ziemer) und nexilo,
  eigener MCP-Server. Die Oberfläche der Apps bleibt dabei gleich.
- Elio-Claude-Schlüssel nur im `localStorage`, nie abgleichen. Keine Normtexte (DIN/VDE) im Wortlaut.
- Keine nativen Apps – es bleiben Web-Apps.

## Offene Aufgabenbereiche (Stand 11.12.2026)

- **Elio:** siehe `docs/elio.md` (Claude-Menüs 1:1, „mitten drin ändern“, Kommentare an Elio, Mobil-UI neu,
  nexilo-Anbindung, nächste Plugins, Elio-Anmeldeseite).
- **Pläne** (Verteilerplan, Gebäudepläne, KNX, Lichtplanung): Verteilerplan 1:1 wie hagerCAD, hagerCAD-PDF-Import.
- **Gebäudetechnik:** Zählerschrank-Konfigurator (Einbaugeräte aus dem Gerätekatalog), Legenden, Netzwerk.
- **Produkte:** gemeinsame Produktdatenbank für alle Apps.
- Weitere Ideen: `IDEEN.md`.

## Bugtest 16.12.2026

- Bericht mit allen Funden (IDs U/V/B/G/E/D) liegt im Projektordner `bugtest/bericht.md`. Übersicht-Funde ab 1.97.439 behoben. EVSE-Funde ab 1.97.454 behoben (V5 nur Testumgebung; V10: „Mode std. RCD“ ist die Einstellung am Messgerät, Text seit 1.97.455 „am Messgerät Modus „std. RCD“ wählen“). Baustelle, Gebäudetechnik, Elio und Dunkelmodus ab 1.97.461 behoben (G7 und E3 kein Fehler; Max 16.12.: B3 bleibt, G11 nur „·“ statt „—“ im Titel, G6 war vermutlich ein Test-Effekt – Gerätebilder kommen erst mit Anmeldung aus dem SharePoint). Beschriftungsstreifen: Reihen beim Drucken an-/abwählbar (1.97.464). three.js liegt jetzt unter `vendor/` (kein cdnjs mehr).
- **Neue Bereiche oder Dienste → mitziehen:** Liste „Entwicklung der Apps“ (`ENTWICKLUNG` + `ENTW_STAND` in `src/start.html`)
  und die Datenschutzseite (`datenschutzView` in `src/profil.js`, jeder fremde Server gehört dort hinein).
- Fehlertexte des Browsers („Failed to fetch“ …) nie roh zeigen: `syncFehlerText()` in `src/profil.js`.
- Entscheidungen Max 16.12.2026: Feldbeschriftungen stehen immer klein oben (`.tf label`, alle Apps). KI-Seite (Azure) ist raus
  (`ki.js` bleibt als Grundlage). Kunden-Anrede „Eheleute“ mit `vorname2`/`nachname2` (`kdEheName` in `src/kunde.js`).
  Aufträge-Tafel (U2/U11) und Verteilerbau-Einteilung (U15) bleiben vorerst so. Abgelehnt: U9 Filter Messgeräte (zu wenige), U14 Handbuch-Knöpfe nach oben.
  U10 Produkte-Kachel „Wallboxen“ hat seit 1.97.622 ein Bild. Eigener Datumswähler seit 1.97.447.

## Präsentation: Geräte-Simulation (16.12.2026, ab 1.97.467)

- Tafel-Ansicht `/vorfuehren/` (`src/vorfuehren.html`): Handy = **iPhone 17 Pro (iOS 27)** oder **Samsung Galaxy S26 (One UI 9)** – Max: „wir haben alle Samsung“, kein Pixel. iPad = iPad Air 11" (iPadOS 27).
  Intern heißt Samsung weiter `android` (Fenstername `vf-geraet:android`).
- Gehäuse nach echten Maßen mit anklickbaren Tasten (Seitentaste = sperren/wecken, Lautstärke), Statusleiste je System, Mitteilungen, Sperrbildschirm,
  Mitteilungszentrale (iOS) bzw. Benachrichtigungen/Schnelleinstellungen (Samsung, links/rechts oben nach unten wischen), Dynamic Island/Live-Benachrichtigung/Now Bar,
  eigene Bildschirmtastatur (QWERTZ; die Fernseher-Tastatur bleibt per `inputmode="none"` zu). Bedienung über die Glocke neben dem Gerät („System“).
- Echte Benachrichtigungen der App (`Notification`/`showNotification`) erscheinen im Rahmen als Systemmitteilung (`vf-medien.js`); Präsentationsschritte können
  `mitteilung:{app,t,x,geraet}` mitgeben (`tour.js`).
- Samsung seit 1.97.470 nach Max' eigenen Galaxy-Screenshots (One UI 9): Sperrbildschirm mit hoher Ziffern-Uhr, Wetter-/Mond-Widget, Now Bar zwischen Telefon und Kamera; Benachrichtigungen als dunkle Glaskarten mit „Benachrichtigungseinst.“/„Löschen“; Schnelleinstellungen mit WLAN-/Bluetooth-Pillen, 4×2-Schalterfeld, Modi/Nachtmodus/Ton, zwei senkrechten Reglern, Musikwiedergabe, „Geräte in der Nähe“/SmartThings; Statusleiste zeigt dort „Telekom.de“. Max' Vorlage-Bilder im Projektordner `praesentation/`.
- Fernbedienung (`src/fern.js` ↔ `src/vorfuehren.html`, seit 1.97.473, Max): Kopplung bleibt **bis zu 30 Minuten ohne Lebenszeichen** bestehen; nur „Trennen“, „Vorführung beenden“, Schließen der Fernbedienung oder neues Koppeln an der Tafel lösen sie vorher. Reißt der direkte Weg ab (iPad schläft, App im Hintergrund, Neuladen), läuft es über die Cloud-Dateien weiter und der direkte Weg wird neu aufgebaut (Befehl „neu“ → neues Angebot der Tafel). Bildschirm bleibt per Wake Lock an. Kopplung der Fernbedienung in `localStorage` `irrgang_vff`. Test: `Debugger.pause` auf der Fernbedienungsseite bildet den Schlaf nach.
- Seit 1.97.480 (Max): links heißt **Desktop** („Desktop + Handy“, „Nur Desktop“) und bleibt immer Desktop-Ansicht – `vf-medien.js` lässt im PC-Rahmen Breiten-Abfragen bis 1024 px als Desktop gelten und meldet `innerWidth` mindestens 1024; App-Größe höchstens 160 % (darunter passt die Desktop-Ansicht nicht mehr). Handy/iPad-Rahmen ohne sichtbare Scrollleisten (sonst springt die Leiste unten). Fernbedienung: Reiter Schritt · Kapitel · Ansicht, am Handy Regler-Beschriftung oben und Apps zweispaltig; „Handy/iPad neben dem Desktop“ steht dort unter Größe.
- Ehrlich bleiben: das ist eine Nachbildung, die App rendert weiter Chrome (kein Safari). Gehäuseform angelehnt an picturepan2/devices.css (MIT), Systemschrift Inter (OFL, `vendor/fonts`) – SF Pro/SamsungOne nicht einbetten.

## Emulator (17.12.2026, ab 1.97.530)

- `/emulator/` (`src/emulator.html`): Apps am PC in iPhone-, iPad- und Samsung-Größe testen, auch zwei Geräte nebeneinander (`?geraet=11,max`).
  Max: **eigene Seite, hat nichts mit dem Vorführmodus zu tun** – nichts davon in `/vorfuehren/` einbauen. Keine Präsentation, keine Beispieldaten, echte Apps mit eigenem Konto.
- Rahmenname `emu-geraet:…` (statt `vf-geraet:…`): `vf-medien.js` stellt damit die Geräteansicht ein, `tour.js` bleibt außen vor.
- `src/emu-geraet.js` (→ `emulator/geraet.js`, nur im Rahmen geladen): Ränder wie am Gerät (`env(safe-area-inset-*)`, App liegt hinter der Statusleiste),
  Maus = Finger (Touch-Ereignisse, Ziehen scrollt mit Nachlauf), Tastatur verkleinert nur `visualViewport`. Darstellung in echten Millimetern, nicht nach Punkten.
- Geräte im Betrieb: ältestes ist ein iPhone 11, der Chef hat ein größeres iPhone (Modell noch offen).

## Irrgang-Blatt (iPhone, Stand 17.12.2026, ab 1.97.514–535)

**Kurzbegriff von Max: „Irrgang-Blatt“.** Sagt Max „als Irrgang-Blatt“ oder „im Blatt-Stil“, gilt alles hier – ohne Rückfrage übernehmen.
Nur iPhone (`IOS_BLATT` / `html.elio-iphone`); iPad, PC und Samsung bleiben wie sie sind.

- **Aufbau:** Blatt von unten, oben **28 px** unter der Statusleiste (seit 1.97.635, Max: rund 3 mm tiefer wie bei Apple; zweites Blatt 40 px), Abdunklung geht bis in die Statusleiste
  (`html::after` und `#sbleiste` ausblenden). Fläche `--surface`, feine Kontur 9 %, Schatten nach oben, Ecken 28 px.
- **Kopf fest oben** (scrollt nie mit), weicher Auslauf darunter: Griff mittig, **rundes X links** (44 pt, gefüllt), Titel mittig 17 pt,
  **runder Haken-Knopf rechts** (44 pt) – grau, bis gespeichert werden kann, dann Akzentfarbe. Nur-Anzeige-Blätter (Wetter) ohne Haken.
- **Inhalt:** nur der Inhalt scrollt (`.db` bzw. `.b2-in`), Gruppen `.ios-grp` mit Fläche `--blatt-grp` (ohne Kontur), Zeilen `.ios-r`, 22 pt Abstand
  zwischen Gruppen; kleine graue Überschrift dicht über der Gruppe (`.ios-k`), Hinweis dicht darunter (`.ios-fuss`). Formular braucht `fg1 ios-form`.
- **Auswahl:** kleine Auswahl als Menü direkt an der Zeile (`iosMenu`, ⌃⌄), große Auswahl als **zweites Blatt** darüber (`blatt2Auf`) mit Tipp-Suche.
  Kunden nie frei eintippen: `iosKundeBlatt()` (Kundendatenbank, „als neuen Kunden“ nur wo nötig). Gewähltes grau hinterlegt bzw. Punkt, nie rote Striche.
- **Ruhig, nichts wackelt:** Blatt bewegt sich bei Tastatur nicht (Tastatur legt sich drüber, unten Platz über `--tast`); Feld-Fokus mit `blFokus`
  (iOS verschiebt die Seite nicht); Hintergrund scrollt nie mit; Ändern von Ort/Tag usw. baut nur den Inhalt neu, nie das ganze Blatt.
- **Schließen:** X, Haken oder nach unten wischen (am Kopf oder im Inhalt, wenn ganz oben) – zählt der Schwung beim Loslassen.
  X/Wischen verwirft, Haken übernimmt. Sortieren per Griff (≡, `.bl-kein-zug`), keine Pfeile hoch/runter.
- **Bausteine:** `dialog(titel,html,aktionen,{blatt:true})` erzwingt das Blatt auch ohne Eingabefelder. Beispiele: Termin (`kalDialogIOS`),
  Vorgang (`vgdFormIOS`), Startseite anpassen (`shAnpInhaltIOS`), Wetter (`wetterDlgIOS`), Scanner (`#sc.sc-ios`).
- FAB-Knöpfe über dem Dock: auf dem iPhone mit Dock-Kontur, Farbe bleibt.
- **Seit 1.97.575:** Blatt-Grundlage liegt in `src/blatt.js` + `src/blatt.css` (Übersicht UND Baustelle, seit 1.97.639 auch EVSE und Gebäudetechnik, Platzhalter `/*BLATT*/`; dort ist `live()` für fehlende Arten abgesichert, weil `kdSeiteIOS` jetzt auch dort greift). Am iPhone wird jedes Fenster außer reinen
  Rückfragen (nur Text) ein Blatt. Alte Formulare wandelt `blattAuto()` selbst um (Felder → Gruppen, Listen/Chips/Auswahl als Gruppe, Knöpfe unten als ganze Zeilen);
  eigene iOS-Formulare (`.ios-form`/`.ios-grp`) bleiben unberührt. Fenster ohne Eingabefeld haben oben keinen Haken (`bl-nur`) und sind nur so hoch wie ihr Inhalt (`bl-fit`, seit 1.97.576); am Griff hochziehen lässt sie mitwachsen und oben einrasten (`bl-voll`, seit 1.97.592). `{blatt:false}` erzwingt das kleine Fenster.
- Aufträge am Handy (seit 1.97.579): Ansicht `handy` (`vgHandyListe`) nach Tagen, „Zeilen“ oder „Heute als Karte“ (`META.vgHArt`, Karte 1:1 wie „Als Nächstes“ mit `shKn`),
  Pillen nur Alle · Meine · Notdienst („Mir zugewiesen“ ist in „Meine“ aufgegangen). Vorgang öffnet am iPhone als Blatt (`vgBlattZeigen`/`vgBlattInhalt`); Fenster aus dem Blatt heraus
  (Termin, Bearbeiten …) führen danach zurück ins Blatt. Dock und „+ Vorgang“ bleiben unangetastet.
- Kundenseite am iPhone (seit 1.97.585, Variante A wie Apple-Kontakte): `kdSeiteIOS` in `src/kunde.js`; Bereiche öffnen als Blatt (`kdBlattAuf`), Anlagen direkt die Anlagen-Seite. iPad/PC unverändert. **Samsung** (seit 1.97.601, `kdIos()` gilt für iPhone und Android, `kdBlattIOS()` nur iPhone): gleiche Seite, Bereiche/Maschinen/Verteiler/Gebäude/Verlauf öffnen als **eigene Seite** (`nav.teil`, Max: „auf keinen Fall aufklappen“), kleine Fenster bleiben normale Fenster.
- **Kein Umschalter Kontakte · Bibliothek · Produkte mehr** (Max 18.12.2026: „Arsch“, seit 1.97.641): Apps setzen `KB_START`/`KB_START_ZIEL` (kunde.js `kbStartKacheln`, `kbIstStart`). Baustelle Handy/iPad: Leiste Baustellen · Aufträge · Kontakte · Bibliothek · Produkte, Notizen + Material als Kacheln auf der Startseite. Gebäudetechnik: Bibliothek + Produkte als Kacheln auf „Installation“. Zurück-Pfeil führt dorthin. PC unverändert. EVSE (seit 1.97.646): Leiste Start · Prüfungen · Kontakte · Bibliothek, Produkte als Kachel auf Start.
- **EVSE-Startseite am iPhone/Samsung** (seit 1.97.650, Max): oben EINE Leiste Überfällig · Bald fällig · In Arbeit (`.ev-leiste`, Variante C, nur Überfällig rot); Weitermachen und Zuletzt bearbeitet als die ursprünglichen Karten (`pItem`), je höchstens 5, „Alle n“ (btn-text wie Übersicht) öffnet ein Blatt; Produkte als Zeile ganz unten → Irrgang-Blatt mit Sortimenten (`evProdukteBlatt`). Abgelehnt: graue Zeilen-Gruppe und Kachel-Band für die Prüfungen. iPad/PC unverändert.
- **EVSE-Prüfung „Auftrag“ am iPhone** (seit 1.97.656, `body.ev-ios-form`, felder.css): Abschnitte als graue Gruppen mit kleiner grauer Überschrift, Felder ohne Kästen; „Umfang dieser Prüfung“ (`.card.wide`) bleibt Karte (Max). Auswahlfelder öffnen `iosMenu` statt System-Rad. Ladestation (`nav.v=="saeule"`) am iPhone seit 1.97.657 als **Übersicht + Blätter** (Max: Variante B, „könnte ein Clou sein“, im Test): `evLpUebersicht` listet alle Abschnitte (Gerät-Reiter + Messgruppen je Ladepunkt) mit Status-Punkt, `evLpBlatt` zeigt den Original-Abschnitt aus `saeuleView` im Blatt, unten „Weiter mit …“; `blattAuffrischen` hält das Blatt nach render() aktuell. Keine Reiter mehr am iPhone.
- **Ladestations-Blätter am iPhone** (seit 1.97.661–665, Max): Weiter nur oben rechts im Kopf (runder Pfeil, letzter Abschnitt Haken; `rechts` in `blattStart`/`BL_ST`, Klasse `.bl-rechts`), kein Weiter-Knopf unten, strikt der Reihe nach. Weiter legt eine Seite im Blatt-Stapel drauf → oben links Zurück-Pfeil, ganz schließen per Wischen (wie Apple). Inhalt per `evGruppen` in einzelne Gruppen mit kleiner Überschrift, `selAlsMenue` ersetzt `<select>` durch App-Menü (nie zusätzlich `#pick`), Messgerät/Adapter/Prüfer per Blatt (`evWahlBlatt`).
- **Gruppenfarbe** (Max 18.12.2026, verärgert): Gruppen auf normalen Seiten immer `--sc` wie Kundenseite/Kontakte, `--blatt-grp` NUR in Blättern. Farben nie selbst neu wählen.
- **Blatt-Stapel** (seit 1.97.651, `blattStart`/`blattSeite`/`blattZurueck` in blatt.js, Max: „das soll in den Blättern weitergehen“): Unterseiten öffnen im selben Blatt, schieben sich von rechts hinein, X wird zum Zurück-Pfeil. Erstes Beispiel Produkte (`pdBlattStart` in produkte.js: Sortimente als große Kacheln zwei pro Reihe (Max: Variante B) → Gruppen → Produkte → Produkt, eigene Suche je Sortiment). Max will das systemweit – neue Unterseiten in Blättern immer so bauen.
- **Kontakte und Bibliothek sind gemeinsame Module** (Max 18.12.2026, seit 1.97.640): in ALLEN Apps 1:1 wie in der Übersicht – Reiter „Kontakte“, Kunden + Kontakte in einer Liste (`kontaktZeile`, `kdNeuWahl` jetzt in kunde.js), Bibliothek-Chips wischbar (felder.css). Änderungen daran immer für alle Apps.
- **Kontakte** (seit 1.97.597, ab 1.97.598 zusammen): oft gebrauchte Nummern, die keine Kunden sind (EDV Achenbach, Mennekes-/Wiha-Support …). Liegen in `DB.kunden` mit `art:"kontakt"`; `live("kunden")` filtert sie in allen Apps heraus (Kundenauswahl bleibt rein), `live("kontakte")` liefert sie. Max 17.12.: Reiter heißt **„Kontakte“**, Kunden und Kontakte stehen in EINER Liste (kein Umschalter, keine Unterteilung), „+ Neu“ fragt „Neuer Kunde“/„Neuer Kontakt“. Ansprechpartner einer Kundenfirma (z. B. Ingo Stenz bei Schneider/Merten) bleiben Ansprechpartner beim Kunden.
- **Kundenverlauf/CRM** (seit 1.97.599, `src/kverlauf.js`, nur Übersicht): eigene Einträge (Anruf/Notiz/Mail) in Art `kverlauf` `{kundeId,art,mit,text,ts,erin:{am,wer,erledigt}}`; Aufträge, Baustellen, Prüfungen, Dokumente kommen automatisch dazu (nur Anzeige). Max: **Verlauf ganz unten unter der Notiz**, Erinnerungs-Karte oben, Wort **„Erinnerung“** (nicht Wiedervorlage), App-Symbole statt Emojis. Erinnerung erscheint am Tag X in der Glocke des Zuständigen (`meldungenRoh`) und oben in „Für dich“ auf der Startseite (seit 1.97.602). **Merkmale** (seit 1.97.600, `kdMmKarte` in `kverlauf.js`): im Hintergrund aus den Daten abgeleitet (Wallbox, KNX, Verteiler, Prüfung fällig, offener Auftrag, Erinnerung, Stammkunde ≥5 in 12 Monaten, Neukunde, Kundenart) – **am Kunden unsichtbar**, nur Filter „Merkmal“ und Suche in Kontakte. Nur mit Labor-Schalter `fn_test_kdMerkmale` (Funktionen für alle › Nur für mich). Elio/KI-Merkmale erst später über nexilo.
- **Einstellungen am iPhone** (seit 1.97.603, alle vier Apps, `einIosUmbau` in `src/profil.js`): wie Apple-Einstellungen, Variante B – Suche oben, graue Gruppen, einzeilig, Wert rechts grau, runde rosa Symbole wie Kundenseite; Suchleiste `.search` und Gruppenfarbe `--sc` wie überall (seit 1.97.605). Keine große Profilkarte oben (Max); die Zeile „Konto“ bleibt (Wert = Name) und öffnet am iPhone das Profil als Irrgang-Blatt (`kontoDialogAlt`, seit 1.97.604).
- **Neu in der App** (seit 1.97.606, Pflicht seit 1.97.608): `docs/neu.md` – **bei JEDER Auslieferung oben eine Zeile** `- Version · Datum · Titel | Erklärung` in Alltagssprache; behobene Fehler mit „Behoben: “ (grüner Punkt), nach größeren Umbauten eine Zusammenfassung statt Einzelschritten. `build.py` bricht ab, wenn die Zeile für die aktuelle VERSION fehlt. `tools/build.py` setzt sie in `NEU_APP` (profil.js) ein; „Wie weit sind die Apps?“ (früher „Entwicklung der Apps“) bekommt `ENTW_STAND` automatisch aus der neuesten Zeile. Einstellungen unten (Max): Gruppe Wünsche und Feedback (ohne Zähler) · Neu in der App (ohne Versionsnummer) · **Was als Nächstes kommt** (seit 1.97.611, `fahrplanZeile`/`fahrplanAuf` in wuensche.js – füllt sich selbst aus Wünschen mit Status Geplant/In Arbeit, Max will nichts pflegen; „Wie weit sind die Apps?“/ENTWICKLUNG ist aus den Einstellungen raus); Impressum · Datenschutz als Leiste an der Versionskarte (`.info-block`). Elio schreibt dort nichts selbst. Seit 1.97.607 beide als **Blatt mit Zeitleiste wie Claudes „Zusammenfassung“** (`zlHtml`/`zlDetail` in profil.js, `entwAuf` in start.html): Punkt + Linie, jeder Eintrag antippbar → Erklärung (iPhone zweites Blatt). Format in neu.md: `- Version · Datum · Titel | Erklärung`.
- **Wünsche und Feedback als Blatt** (seit 1.97.610, iPhone, `wuBlatt` in `src/wuensche.js`, Aktion `wunschBlatt` – NICHT mit „wu“+Großbuchstabe beginnen, das fängt der alte Wunsch-Klick ab): Kacheln Idee · Fehler · Lob (Variante C) → zweites Blatt zum Schreiben (je Art eigene Farbe/Frage, Betrifft-Menü, Screenshots, „Gibt es vielleicht schon“); „Am meisten gewünscht“ mit Daumen hoch/runter rechts (Variante E; hoch = `stimmen`, runter = `gegen`), „Dank euch umgesetzt“, „Alle Einträge“ → bisherige Seite. Danke-Moment: grüner Daumen, „Dein Eintrag wurde an die Entwickler weitergegeben“ (Max: nicht „Max hat's bekommen“, kein Haken).
- **Synchronisierung am iPhone** (seit 1.97.612, `syncLeiste`/`syncBlatt` in profil.js): schmale Leiste unter der Suche (Variante B, mehr Abstand), Farbe = Punkt am Profilbild (`--ok`/`--outline`/`--err`); Wort „Synchronisierung“/„Alles aktuell“ statt dreimal „Abgleich“; Antippen → Blatt mit drehendem Ring, Balken „x von y hochgeladen“, Wartet auf Upload, Verbindung, Alles neu laden. PC behält die Karte `syncKarte`.
- **Kalender am iPhone** (seit 1.97.613, `kalIosView` in kalender.js, Variante A wie Apple): großer Monat + „Heute“/Monat-Liste/Filter rund, Wochenleiste (wischen = Woche, Tag antippen = springen, Punkte = Termine), Termine mit farbigem Punkt statt Balken, Uhrzeit rechts; Monat mit Punkten, wischen = Monat. Im Dock nichts markiert.
- **Benachrichtigungen am iPhone** (seit 1.97.614, `mlIosHtml` in anforderung.js, Variante B „Postfach“): Umschalter Alle · Ungelesen · Angeheftet, Filter-Knopf (Kategorien + Archiv) per `iosMenu`, Tage als graue Gruppen; nach links wischen → Anheften · Archivieren · Löschen (`S.arch` neu in mlSt). Kategorie „Meldungen“ behält ihre eigene Ansicht.
- **Kontaktliste am iPhone** (seit 1.97.615, `kdListeIosHtml` in kunde.js, Variante B): je Buchstabe eine graue Gruppe `.kdl-g`, Name + EINE Zeile Ort · Kd.-Nr. (Kontakte: Ort · Nummer + Anruf-Knopf, **keine Notiz** – Max 18.12.: „eine Einheit“), keine Plaketten, unten 150 px Platz. Seit 1.97.628 auch am Samsung (`kdIos()`). FAB-Menü: „Neuer Kunde“ / „Neuer Kontakt“ (ohne Klammerzusatz).
- **Messgeräte am iPhone** (seit 1.97.616, `gerListe` in start.html): graue Gruppen wie Kontakte, kleine graue Überschrift, Kurzname groß, Plakette „Kalibriert bis …“ bleibt (Max), Dock ohne Markierung. iPad/PC behalten rote Überschriften mit Zahl. Antippen (seit 1.97.617): wer bearbeiten darf → Irrgang-Blatt `gerFormIOS` (Gruppen Gerät/Nummern/Kalibrierung/Zugeteilt/Beschreibung, Menüs per `data-gi`, Datum über System-Rad), alle anderen → Ansicht `gerAnsichtIOS` mit großem Bild und Plakette. „Notiz“ heißt dort **Beschreibung**. Kleine Überschriften über Gruppen sitzen dicht über der Gruppe (`margin:0 6px -14px`, je Blatt eigene Klasse). **Schema am iPhone (Max 17.12.):** überall graue Gruppen mit kleiner grauer Überschrift, keine roten Abschnittsüberschriften.
- **Bibliothek am iPhone** (seit 1.97.618, Klasse `bib-ios`): nur Überschriften klein und grau. Max: Ordner-Ansicht mit zwei großen Ordnern pro Reihe bleibt – drei pro Reihe und Ordner als Liste abgelehnt. **Im Ordner** (seit 1.97.620, Variante A, `bbKopfIos` in bibliothek.js): Ordnername im Kopf mit Zurück-Pfeil (`body.bb-in`, Pfad-Faden `.bb-pfad` ausgeblendet, `#backBtn` klickt `.bb-zur`), „Neuer Ordner“/„Datei ablegen“ hinter dem + (`#fab` data-act `bbPlus` → `iosMenu`), Unterordner auch zwei pro Reihe. Filter als Irrgang-Blatt `bbFilterBlatt` (Sortieren mit Punkt, Kunde über zweites Blatt mit Suche). Gewählter Eintrag in `kontextMenu` (`.mi.an`) überall grau statt rosa. Ansicht Liste (seit 1.97.621): graue Gruppen je Buchstabe wie Kontakte (`.abc-gr`/`.abc-l` unter `.bib-ios`), Kacheln zwei pro Reihe.
- **Kopf beim Scrollen** (seit 1.97.619): weicher Auslauf wie auf der Startseite auf allen Seiten (`.topbar.scrolled::after`), keine harte Linie Seit 1.97.645 in ALLEN Apps (felder.css), Max: Standard. Kontakte (`art:"kontakt"`) haben das Männchen-Symbol (`person`), nicht das Telefon.
- **Produkte am iPhone** (seit 1.97.622, `pdBlatt`/`pdIos` in produkte.js): Produkt öffnet als Irrgang-Blatt, Variante/Alternative antippen tauscht nur den Inhalt (Titel im Kopf mit). Kein Pfad-Faden (`.pd-pfad`), Sortieren/Filter graue Pillen, Sortier-Menü per `iosMenu`, Abschnittstitel der Karten klein und grau. Sortiment Wallboxen hat das Bild `produkte/gruppen/wallbox.webp` von Max (U10 erledigt; Bild mit Rand, weil die Kachel es um 1,25 vergrößert). Seit 1.97.623 auch in der Baustelle als Blatt, „Alle löschen“ im Filter nicht rot.
- **Baustelle am iPhone** (seit 1.97.624, Max: „Übersicht ist die Vorlage, so wenig wie möglich entscheiden“): `kdListeIos` liegt jetzt in `src/blatt.js` (für beide Apps), `kdListeIosHtml` in `src/kunde.js`, Karten-Knöpfe `shKn`/`shKunde`/`shTel`/`shOrtOk`/`shRoute` in `src/vorgaenge.js`, Kartenstil `sh-…` zusätzlich in felder.css. Dadurch gelten Kunden-Liste, Aufträge am Handy (`vgHandy` ohne Übersicht-Bedingung), Vorgang-Blatt, Bibliothek und Produkte dort genauso. Am iPhone sind alle `.sec-lbl` klein und grau (beide Apps). Seit 1.97.625: Baustellen-Start „Meine Aufträge“ als `vh-g`-Zeilen (`vgMeineKarte`), Baustellen-/Material-Listen als graue Gruppe (Klasse `ios-liste`/`.mat-st`), Materialanforderungen graue Zeile, Notizen als Liste wie Apple-Notizen (`nZeileIos`).
- **Art der Telefonnummer** (seit 1.97.626, alle Apps, `src/kunde.js`): `TEL_ARTEN` mit Zentrale, Vertrieb, Support, Infoline, Notdienst; „Eigene Bezeichnung …“ macht das Feld zum Textfeld. `telArtenAlle()` sammelt selbst geschriebene Arten aus allen Kunden/Kontakten und bietet sie überall wieder an. Auswahl per App-Menü (`iosMenu`, in EVSE/Gebäudetechnik `kontextMenu` über dem Fenster) statt `<select>`.
- **Eigene Firma als Kunde** (seit 1.97.627, `kdFirmaSeed` in kunde.js, aufgerufen in `render()` der Übersicht): Kunde `kd-eigene-firma` „Elektro Irrgang“, `eigen:true`, **ohne Kundennummer**, Logo `brand/firma-avatar.png`, in Listen „Eigene Firma“ statt Kd.-Nr. Für E-Checks im eigenen Betrieb und Tests. Einmalig angelegt (`META.kdFirma`), gelöscht bleibt gelöscht.
- **Umgebung beim Kunden** (seit 1.97.630, kunde.js `nahFuellen`/`nahBlatt`/`karteOffline`): „In der Nähe“ (`#kdNah`) unter der Karte – zugeklappt (Samsung/iPad/PC klappt auf), am iPhone Irrgang-Blatt mit großer Karte (`#nahMap`, eigene MapLibre-Instanz) + Liste; Gruppen Tanken und Laden · Einkaufen · Notfall · Sonstiges, je Art max. 3, Entfernung + Route-Knopf. Weite Suche (`kartePoiWeit`, Einstellung `weit`, Std. 10 km) für Krankenhaus/Ladesäule/Tankstelle/Baumarkt. Karte: nur runde Symbole, Name beim Antippen (`.kd-poi.zeig`). Offline (`off`/`offR`, Std. an/1 km): Kacheln Zoom 14–17 (Straßenkarte + Luftbild) in Cache `irrgang-karte`, alle vier `sw.js` liefern Kartenhosts aus diesem Cache (Stil/Schriften/MapLibre stale-while-revalidate). Einstellungen unter „Karte beim Kunden“. Nadel: Irrgang-Rot mit weißem Rand (seit 1.97.629). Seit 1.97.631 (Max): kleine Karte am Handy bedienbar (kein Überzug mehr, + / − und eingeklappte ⓘ wie überall, `karteKnoepfe`), Tipp auf die **Adresse** öffnet Apple Karten/Google Maps; Blatt-Karte hat dieselben Knöpfe.
- **Seite sperren bei offenem Blatt/Fenster** (alle vier Apps, `html.scroll-sperre`): nur `html` bekommt `overflow:hidden`, nie `body` – sonst verliert der sticky Kopf den Halt und springt weg (Max 18.12.2026, seit 1.97.631).
- **App-Ebene** (seit 1.97.638, `src/ebene.js`, alle Apps): Am iPhone hat jede Home-Bildschirm-App ihren eigenen Speicher; Sprünge in eine andere App (`../echeck/` …) landeten im Safari-Fenster ohne Daten/Anmeldung. Installierte App am iPhone öffnet andere Apps jetzt als Vollbild-iframe (`appSprung(url)` statt `location.href`, Links auf andere Apps werden abgefangen). In der Ebene (Fenstername `irrgang-ebene:<oben>:<unten>`) werden `env(safe-area-inset-*)` ersetzt; `#backBtn` bleibt ganz oben sichtbar und schließt die Ebene. Neue Sprünge in andere Apps immer über `appSprung`.
- Anrufen mit mehreren Nummern: `anrufWahl()` in `src/kunde.js` (Kunde + Ansprechpartner, iPhone als Blatt).
