# Änderungen nach dem Einfrieren (ab 13.12.2026)

Der Einfrierpunkt wurde auf Freitag, 18.12.2026, früh verschoben. Bis dahin kommen noch Änderungen dazu.

Der Stand 1.97.383 ist an UPBITS übergeben. Alles hier wurde danach noch geändert
und muss in der Laravel-Fassung **nachkontrolliert bzw. nachgezogen** werden.

## 1.97.384 (15.12.2026) – Bugfixes

| # | App | Fehler | Behebung | Dateien |
|---|---|---|---|---|
| 1 | Übersicht, Gebäudetechnik | Kunden/Standorte ließen sich nicht löschen, sobald noch etwas daran hing (Standorte, Prüfungen, Dateien) | Rückfrage nennt die Anzahl, „Mit allem löschen“ löscht Kunde/Standort samt Prüfungen, Verteilern, Gebäuden und Dateien in allen Apps (Lösch-Auftrag in `einstellungen`: `kdLoeschen` für Kunden, neu `ortLoeschen` für Standorte). Nur Admin; Mitarbeiter bekommen eine Meldung statt nichts | `src/kunde.js` (`kdLoeschUmfang`, `kdLoeschFragen`, `kdLoeschenAus`, `hsTauschLauf`), `src/start.html`, `src/echeck.html` (`locDelAsk`/`locDel`) |
| 2 | Gebäudetechnik | Verteiler ohne Kunde: in der Liste nicht löschbar, in der Ansicht stand nur „Legende löschen“ | Liste „Installation → Verteiler“: nach links wischen löscht (mit „Rückgängig“), für Verteiler beim Kunden und ohne Kunde. In der Ansicht heißt der Knopf „Verteiler löschen“ | `src/wisch.js` (`WISCH_AKT.leg`, `WISCH_AKT.vt`), `src/verteiler.js`, `src/legende.js` (`legIstVt`) |
| 3 | Übersicht → Kalender | Wochenansicht: ganztägige Termine ragten rechts aus ihrer Spalte | Spalten `minmax(0,1fr)` – lange Titel werden abgeschnitten statt die Spalte zu verbreitern | `src/felder.css` (`.kal-wk`, `.kal-wg`, `.kal-wgt`, `.kal-wsps`) |
| 4 | EVSE | Ladesäulen ließen sich nicht abschließen, weil die 6-mA-DC-Messung Pflicht war | Neuer Schalter „6 mA DC prüfen? Ja / Nein, nicht geprüft“ (Feld `dcAus` je Ladestation). Bei „Nein“ entfällt die Zeile, im PDF steht „6 mA DC: nicht geprüft“ | `src/app.html` (`dcPflicht`, `rowVisible`, Fall `dcAus`, PDF, `ST_TECHNIK`) |
| 5 | EVSE | „RCD im Verteiler über den FEV300 messbar? Ja / Nein“ war unverständlich | Neue Frage „Wo misst du den RCD? Über FEV300 / Im Verteiler / Gar nicht“. „Im Verteiler“ (Feld `rcdAmVt`) behält die Messwerte, im PDF steht „RCD direkt im Verteiler gemessen“. „Gar nicht“ = bisheriges `rcdIntern` | `src/app.html` |

Neue Datenfelder: `dcAus`, `rcdAmVt` (EVSE-Ladestation), Lösch-Auftrag `typ:"ortLoeschen"` in `einstellungen`.

## 1.97.385 (15.12.2026) – Elio

| # | Fehler | Behebung | Dateien |
|---|---|---|---|
| 6 | „Kopieren“ unter Nachrichten tat nichts | Die Aktion `mkop` wurde vom Materialkarten-Zweig (`/^mk/`) abgefangen. Jetzt nur noch die echten Materialkarten-Aktionen | `src/elio.js` |
| 7 | Rückmeldung (Daumen runter) brach ab bzw. ging nicht, wenn man tippte | Rückmeldung ist jetzt ein Fenster (`elioBewDlg`) statt eines Formulars unter der Antwort – der Abgleich zeichnet den Chat nicht mehr darunter weg. Senden geht auch, während Elio schreibt | `src/elio.js`, `src/elio/kern.css` |
| 8 | Elio-Fenster ragten auf dem iPad rechts aus dem Bild | `elioDlgLage` hält das Fenster im Bildschirm | `src/elio.js` |

## 1.97.386 (15.12.2026) – Elio

| # | Fehler | Behebung | Dateien |
|---|---|---|---|
| 9 | Scrollleiste im Eingabefeld bei kurzer oder leerer Eingabe | Feld ohne Scrollleiste (`overflow-y:hidden`), sie kommt nur, wenn der Text über die Höchsthöhe von 120 px geht (`elioEinHoehe`) | `src/elio.js`, `src/elio/kern.css` |
