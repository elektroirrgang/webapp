/* ===== Normen & Regeln: Nachschlagewerk (08.12.2026) =====
   EIGENE Erklärungen nach gängiger Praxis (DIN/VDE, DGUV) – KEINE Normtexte im Wortlaut (Urheberrecht).
   Jede Angabe mit Verweis auf die Norm; maßgeblich ist immer die Original-Norm.
   Gleiches Textformat wie das Betriebshandbuch: Absätze, "## Zwischenüberschrift", "- Aufzählung",
   "1. nummeriert", "**fett**", "> Hinweis", "> ! Warnung", und Tabellen als | Spalte | Spalte |.
   Ein gespeicherter Artikel (Datenart "normen", gleiche id) ersetzt den Entwurf hier.
   WERTE SIND MAX' PRÜFUNG VORBEHALTEN – erste Fassung nach Standardpraxis. */
const NR_KAPITEL=[["arbeitsschutz","Arbeitsschutz & Recht"],["messen","Messen & Prüfen"],["maschinen","Maschinen (VDE 0113-1)"],["einsatzorte","Besondere Einsatzorte"],["normen","Normen-Übersicht"],["grenzwerte","Grenzwerte & Tabellen"]];

const NR_VORLAGE=[

/* ---------- Arbeitsschutz ---------- */
{id:"nr-5sr",kapitel:"arbeitsschutz",titel:"Die fünf Sicherheitsregeln",norm:"DIN VDE 0105-100",inhalt:`Vor jeder Arbeit an elektrischen Anlagen gelten die fünf Sicherheitsregeln – **immer in dieser Reihenfolge**.

1. **Freischalten** – allpolig und allseitig trennen.
2. **Gegen Wiedereinschalten sichern** – Sicherungen entnehmen oder sperren, Schild „Nicht schalten – es wird gearbeitet“.
3. **Spannungsfreiheit feststellen** – allpolig an der Arbeitsstelle, mit zweipoligem Spannungsprüfer. Prüfer vorher und nachher an bekannter Spannung testen.
4. **Erden und kurzschließen** – in Niederspannung, wenn Rückspannung/Wiedereinschaltung möglich ist (PV, Notstrom, Freileitung).
5. **Benachbarte unter Spannung stehende Teile abdecken oder abschranken.**

Aufheben erst nach Abschluss der Arbeit, in umgekehrter Reihenfolge, wenn alle informiert sind.

> Grundlage: DIN VDE 0105-100. So arbeiten wir – siehe auch Betriebshandbuch „Arbeitssicherheit“.`},

{id:"nr-spannungsfrei",kapitel:"arbeitsschutz",titel:"Spannungsfreiheit richtig feststellen",norm:"DIN VDE 0105-100",inhalt:`Spannungsfreiheit ist Regel 3 der fünf Sicherheitsregeln – der häufigste Fehler ist, sie zu überspringen oder falsch zu prüfen.

## So geht's
- **Zweipoliger Spannungsprüfer** nach DIN EN 61243-3 (z. B. Duspol). Kein Phasenprüfer/Lügenstift, keine Multimeter-Krücke.
- **Allpolig** prüfen: L1–L2, L2–L3, L1–L3, jede Phase gegen N und gegen PE.
- **Vorher und nachher** an einer bekannten Spannung testen, dass der Prüfer funktioniert („Eigentest“).

> ! Erst wenn alle Messungen null zeigen, ist die Stelle spannungsfrei. Im Zweifel: Meister fragen.`},

{id:"nr-psa",kapitel:"arbeitsschutz",titel:"Persönliche Schutzausrüstung (PSA)",norm:"DGUV / TRBS",inhalt:`PSA ist die letzte Schutzstufe – zuerst kommt immer das Freischalten.

## Standard auf der Baustelle
- **Sicherheitsschuhe** (S3) und zweckmäßige Arbeitskleidung.
- **Schutzbrille** bei Bohren, Schleifen, Stemmen, Arbeiten über Kopf.
- **Gehörschutz** bei lauten Maschinen.
- **Handschuhe** je nach Tätigkeit – nicht an drehenden Maschinen.

## Bei Arbeiten unter Spannung / in der Nähe
- Isolierende Handschuhe, Gesichtsschutz, schwer entflammbare Kleidung, isoliertes Werkzeug (1000 V).
- Störlichtbogen-Gefährdung beachten (Verteiler, NSHV).

> Grundlage: DGUV-Regeln und Gefährdungsbeurteilung. Was fehlt, beim Chef/Büro melden.`},

{id:"nr-dguv3",kapitel:"arbeitsschutz",titel:"DGUV V3 – Prüfung elektrischer Betriebsmittel",norm:"DGUV Vorschrift 3",inhalt:`Die DGUV Vorschrift 3 verpflichtet den Unternehmer, elektrische Anlagen und Betriebsmittel regelmäßig von einer Elektrofachkraft prüfen zu lassen.

## Was wird geprüft
- **Ortsveränderliche Betriebsmittel** (Geräte mit Stecker) – nach DIN VDE 0701-0702.
- **Ortsfeste Anlagen und Maschinen** – nach DIN VDE 0105-100 bzw. 0100-600.

## Fristen (Richtwerte)
- Die genaue Frist ergibt sich aus der Gefährdungsbeurteilung und der Fehlerquote.
- Üblich: ortsveränderliche Geräte je nach Einsatz **6 Monate bis 2 Jahre**, Anlagen oft **4 Jahre**, besondere Betriebsstätten kürzer.

> Grundlage: DGUV V3. Konkrete Fristen stehen beim Kunden/Betrieb; im Zweifel Meister fragen.`},

/* ---------- Messen & Prüfen ---------- */
{id:"nr-ablauf",kapitel:"messen",titel:"Prüfablauf: Besichtigen – Erproben – Messen",norm:"DIN VDE 0100-600",inhalt:`Jede Prüfung einer Anlage läuft in dieser Reihenfolge – erst anschauen, dann funktionieren lassen, dann messen.

1. **Besichtigen** – vor dem Einschalten: richtige Betriebsmittel, Schutzart, Leitungsverlegung, Kennzeichnung, Schutzleiter, keine sichtbaren Mängel.
2. **Erproben** – Funktion der Schutz- und Schaltgeräte: FI-Prüftaste, Schalten, Drehfeld.
3. **Messen** – die elektrischen Werte in sinnvoller Reihenfolge (siehe „Reihenfolge der Messungen“).

Am Ende: Bewertung und **Protokoll** mit allen Messwerten und Grenzwerten.

> Grundlage: DIN VDE 0100-600 (Erstprüfung). Für die Wiederholung gilt DIN VDE 0105-100.`},

{id:"nr-reihenfolge",kapitel:"messen",titel:"Reihenfolge der Messungen",norm:"DIN VDE 0100-600",inhalt:`Die Messungen bauen aufeinander auf – die spannungsfreien zuerst, dann unter Spannung.

## Im spannungsfreien Zustand
1. **Durchgängigkeit des Schutzleiters** (Niederohm).
2. **Isolationswiderstand.**

## Im eingeschalteten Zustand
3. **Schleifenimpedanz / Netzinnenwiderstand** (Z_s, Z_i).
4. **RCD-Prüfung** (Auslösestrom und -zeit).
5. **Drehfeld** und **Spannung.**

> Warum so: Erst prüfen, dass nichts einen Schluss hat (Isolation), bevor man einschaltet. Die Schleifenimpedanz braucht dagegen Netzspannung.`},

{id:"nr-niederohm",kapitel:"messen",titel:"Durchgängigkeit des Schutzleiters (Niederohm)",norm:"DIN VDE 0100-600",inhalt:`Prüft, dass Schutzleiter und Potentialausgleich **durchgehend niederohmig** verbunden sind.

## So wird gemessen
- Mit einem Prüfstrom von **mindestens 200 mA** (Niederohmmessung), spannungsfrei.
- Gemessen wird z. B. von der Haupterdungsschiene bis zum Schutzkontakt jeder Steckdose/jedem Gehäuse.
- Messleitungswiderstand vorher **nullen** (abgleichen).

## Bewertung
- Es gibt keinen festen Normgrenzwert für R_PE; bewertet wird über einen Richtwert bzw. den erwarteten Wert aus Länge und Querschnitt.
- Praxis-Richtwert: wenige Hundert mΩ bis ~1 Ω, je nach Leitungslänge. Auffällig hohe Werte = schlechte Verbindung.

> Grundlage: DIN VDE 0100-600. Wert bitte an eurer Praxis/Messgerät prüfen.`},

{id:"nr-iso",kapitel:"messen",titel:"Isolationswiderstand",norm:"DIN VDE 0100-600",inhalt:`Prüft, dass die Isolation zwischen aktiven Leitern und gegen PE in Ordnung ist – spannungsfrei, Verbraucher abgeklemmt.

## Prüfspannung und Mindestwert

| Stromkreis | Prüfspannung (DC) | Mindestwert |
| --- | --- | --- |
| SELV / PELV | 250 V | 0,5 MΩ |
| bis 500 V (übliche 230/400-V-Anlage) | 500 V | 1,0 MΩ |
| über 500 V | 1000 V | 1,0 MΩ |

## Praxis
- Zwischen L–N, L–PE, N–PE messen (bzw. aktive Leiter gegen PE).
- Elektronik, Überspannungsableiter und empfindliche Verbraucher vorher trennen.

> Grundlage: DIN VDE 0100-600. Werte bitte gegenprüfen.`},

{id:"nr-schleife",kapitel:"messen",titel:"Schleifenimpedanz Z_s und Abschaltbedingung",norm:"DIN VDE 0100-410 / -600",inhalt:`Die Schleifenimpedanz entscheidet, ob im Fehlerfall die Schutzeinrichtung **schnell genug** abschaltet.

## Bedingung
Z_s × I_a ≤ U_0

- **Z_s** = gemessene Schleifenimpedanz (Fehlerschleife L–PE)
- **I_a** = Abschaltstrom der Schutzeinrichtung in der geforderten Zeit
- **U_0** = Nennspannung gegen Erde (230 V)

Daraus: **Z_s zulässig = U_0 / I_a**. Das Messgerät rechnet das aus der eingestellten Absicherung meist selbst.

## Abschaltzeiten (TN, 230 V)
- Endstromkreise bis 32 A: **0,4 s**
- Verteilungsstromkreise und > 32 A: **5 s**

## Beispiel
B16 (LS Typ B): I_a = 5 × 16 A = 80 A → Z_s zulässig = 230 V / 80 A = **2,87 Ω**. Gemessen z. B. 0,9 Ω → in Ordnung. Gemessen 3,2 Ω → zu hoch, schaltet nicht sicher ab.

> ! Z_s immer an der **ungünstigsten (entferntesten) Stelle** des Stromkreises messen. Grundlage: DIN VDE 0100-410, Werte siehe „Schleifenimpedanz: zulässige Z_s-Werte“.`},

{id:"nr-rcd",kapitel:"messen",titel:"RCD-Prüfung (FI-Schutzschalter)",norm:"DIN VDE 0100-410 / -600",inhalt:`Der RCD (FI) muss bei einem Fehlerstrom **rechtzeitig** auslösen. Geprüft werden Auslösestrom und Auslösezeit.

## Was wird gemessen
- **Auslösestrom**: steigend bis zum Auslösen – muss zwischen **0,5 × I_ΔN und I_ΔN** liegen.
- **Auslösezeit** bei I_ΔN und bei 5 × I_ΔN.
- **FI-Prüftaste** zusätzlich betätigen (mechanische Funktion).

## Typen (Auswahl)
- **Typ AC** – nur sinusförmige Wechselfehlerströme (für reine Wechselstromkreise; für viele Anwendungen nicht mehr zulässig).
- **Typ A** – Standard im Wohn-/Zweckbau, auch pulsierende Gleichfehlerströme.
- **Typ F** – zusätzlich für Frequenzumrichter (z. B. Waschmaschinen mit FU).
- **Typ B / B+** – auch glatte Gleichfehlerströme (PV, Ladeeinrichtungen, FU).

## In der Praxis
- An mehreren Punkten stichprobenartig messen, nicht nur am RCD selbst.
- Vorgelagerte **selektive RCD (Typ S)** können mitauslösen – vorher klären, sonst fällt mehr aus als gewollt.
- **Zusatzschutz**: Steckdosen bis 32 A und Endstromkreise im Außenbereich brauchen einen RCD mit **I_ΔN ≤ 30 mA**.

> Grundlage: DIN VDE 0100-410. Grenzwerte siehe „RCD: Auslösezeiten & -ströme“.`},

{id:"nr-drehfeld",kapitel:"messen",titel:"Drehfeld, Spannung & Polarität",norm:"DIN VDE 0100-600",inhalt:`Gehört zum „Erproben“ und zu den abschließenden Messungen.

## Drehfeld
- **Rechtsdrehfeld** ist Pflicht an Drehstrom-Steckdosen (CEE) und für die richtige Drehrichtung von Motoren.
- Reihenfolge L1 → L2 → L3 mit dem Drehfeldmessgerät prüfen.

## Spannung
| Messung | Erwartet (ca.) |
| --- | --- |
| L gegen N | 230 V |
| L gegen L | 400 V |
| N gegen PE | nahe 0 V |

## Polarität
- Schalt- und Schutzgeräte (Sicherung, LS) liegen **im Außenleiter (L)**, nicht im Neutralleiter.
- L und N dürfen nicht vertauscht sein – an Steckdosen und Klemmen prüfen.

> Grundlage: DIN VDE 0100-600. Werte bitte gegenprüfen.`},

{id:"nr-netzform",kapitel:"messen",titel:"Netzformen: TN, TT, IT",norm:"DIN VDE 0100-410",inhalt:`Die Netzform bestimmt, wie der Schutz gegen elektrischen Schlag funktioniert – und was gemessen wird.

| Netz | Erde / PE | Schutz vor allem über |
| --- | --- | --- |
| TN-C | PEN gemeinsam | Überstrom / kurze Z_s |
| TN-S | getrennt N und PE | Überstrom + RCD |
| TN-C-S | erst PEN, dann getrennt | Überstrom + RCD |
| TT | eigener Erder beim Kunden | **RCD** (hohe Erdungswiderstände) |
| IT | nicht/​hochohmig geerdet | Isolationsüberwachung |

## Praxis
- Im **TT-Netz** ist der RCD meist das tragende Schutzelement – Z_s ist dort oft zu hoch für reine Überstromabschaltung.
- Netzform vor der Prüfung feststellen (Hausanschluss, Zählerschrank).

> Grundlage: DIN VDE 0100-410. Bitte gegenprüfen.`},

{id:"nr-spannungsfall",kapitel:"messen",titel:"Spannungsfall",norm:"DIN VDE 0100-520",inhalt:`Zu lange oder zu dünne Leitungen führen zu Spannungsfall – am Ende kommt zu wenig an.

## Richtwerte (von der Übergabestelle bis zum Verbraucher)
- **Beleuchtung: 3 %**
- **übrige Verbraucher: 5 %**

## Wogegen hilft
- Größerer **Querschnitt**, kürzere Leitungswege.
- Bei langen Zuleitungen (z. B. Außenanlage, Halle) vorher rechnen.

> Grundlage: DIN VDE 0100-520 (Anhang). Die Prozentwerte sind Richtwerte – bitte gegenprüfen.`},

{id:"nr-messgeraet",kapitel:"messen",titel:"Messgerät richtig nutzen",norm:"DIN VDE 0413 / DIN EN 61557",inhalt:`Ein Messwert ist nur so gut wie das Gerät und seine Handhabung.

## Vor der Messung
- **Kalibrierfrist** prüfen – nie mit überfälligem Gerät messen (steht in der Übersicht unter „Messgeräte“).
- Messleitungen auf Beschädigung prüfen, Messspitzen nach **GS38**.
- Bei Niederohm- und Schleifenmessung die **Messleitungen nullen** (Abgleich).

## Spannungsprüfer
- Zweipolig nach DIN EN 61243-3, vor und nach der Messung an bekannter Spannung testen.

## Geräte bei uns
- Wiha MFT one (Installationstester), Fluke FEV300 (Wallbox). Werte landen automatisch im Protokoll.

> Grundlage: Messgerätenormen DIN VDE 0413 / DIN EN 61557.`},

{id:"nr-protokoll",kapitel:"messen",titel:"Das Prüfprotokoll",norm:"DIN VDE 0100-600",inhalt:`Jede Prüfung endet mit einem Protokoll – ohne Protokoll keine Prüfung.

## Was reingehört
- Anlage/Kunde, Datum, **Prüfer** und verwendete **Messgeräte** (mit Kalibrierstand).
- Jeder **Messwert mit Grenzwert** daneben.
- Festgestellte **Mängel** mit Foto.
- **Bewertung**: bestanden / nicht bestanden, und die nächste Frist.
- Unterschrift.

## Bei Elektro Irrgang
- EVSE und Gebäudetechnik erzeugen das PDF automatisch.
- Das fertige Protokoll geht an **info@** – der Chef prüft und gibt es mit der Rechnung an den Kunden.

> Grundlage: DIN VDE 0100-600 (Dokumentation).`},

{id:"nr-geraete-sk",kapitel:"messen",titel:"Geräteprüfung nach Schutzklasse",norm:"DIN EN 50678 / 50699 (VDE 0701/0702)",inhalt:`Wie ortsveränderliche Geräte geprüft werden – je nach Schutzklasse. Reihenfolge immer: **Sichtprüfung → Messungen → Funktionsprüfung → Protokoll.**

## Schutzklasse I – mit Schutzleiter (Schutzkontaktstecker)
- **Schutzleiterwiderstand**: ≤ 0,3 Ω bis 5 m Leitung (bei I_N ≤ 16 A); je weitere 7,5 m + 0,1 Ω, höchstens **1,0 Ω**.
- **Isolationswiderstand** mit 500 V DC (Gerät eingeschaltet): **≥ 1 MΩ**; bei Geräten mit Heizelement **≥ 0,3 MΩ**.
- Statt oder zusätzlich zur Isolationsmessung **Schutzleiterstrom**: **≤ 3,5 mA**; bei Heizgeräten 1 mA/kW bis max. 10 mA.

## Schutzklasse II – schutzisoliert (Eurostecker)
- **Isolationswiderstand** mit 500 V DC: **≥ 2 MΩ**.
- **Berührungsstrom** an berührbaren leitfähigen Teilen: **≤ 0,5 mA** – alle Metallteile abtasten.

## Schutzklasse III – Schutzkleinspannung (SELV/PELV)
- **Isolationswiderstand** mit 500 V DC: **≥ 0,25 MΩ**.

## Geräte, die sich nicht einschalten lassen
Elektronik, Relais, Drehzahlregelung, Unterspannungsauslöser: Isolationsmessung ersatzweise **≥ 2 MΩ**, bzw. Schutzleiter-/Berührungsstrom über das **Ersatz-Ableitstromverfahren**.

> ! Isolationsmessung mit 500 V kann empfindliche Elektronik beschädigen – dann das Ersatz-Ableitstromverfahren nutzen. Werte nach DIN EN 50678/50699 – bitte gegenprüfen.`},

{id:"nr-geraete-begriffe",kapitel:"messen",titel:"Geräteprüfung: Messverfahren & Begriffe",norm:"DIN EN 50678 / 50699",inhalt:`Kurz erklärt, was bei der Geräteprüfung gemeint ist.

## Messverfahren
- **Direktes Messverfahren** – misst den Strom direkt über den Schutzleiter bei Betriebsspannung (Gerät läuft).
- **Differenzstrom-Messverfahren** – misst die Differenz aller zu- und abfließenden Ströme; was „fehlt“, fließt über Erde ab.
- **Ersatz-Ableitstromverfahren** – misst mit kleiner Prüfspannung statt Netzspannung; schonend für empfindliche Geräte.

## Begriffe
- **Ableitstrom** – Strom, der im Normalbetrieb ungewollt über die Isolation oder den Schutzleiter gegen Erde abfließt. Ein zu hoher Ableitstrom deutet auf ein Isolationsproblem hin. Schutzleiterstrom und Berührungsstrom sind Formen des Ableitstroms.
- **Schutzleiterwiderstand** – Widerstand der PE-Verbindung vom Stecker bis zu den berührbaren Metallteilen. Je kleiner, desto besser.
- **Schutzleiterstrom** – der Teil des Ableitstroms, der im Normalbetrieb über den Schutzleiter abfließt.
- **Berührungsstrom** – der Teil des Ableitstroms, der bei Berührung über den Körper fließen würde.
- **Isolationswiderstand** – Widerstand der Isolation; je höher, desto besser.
- **Schutzkleinspannung (SELV/PELV)** – ≤ 50 V AC bzw. 120 V DC, galvanisch getrennt (Schutzklasse III).

## Schutzklassen
- **I** – berührbare Metallteile sind mit dem Schutzleiter verbunden (Schutzkontaktstecker).
- **II** – doppelte/verstärkte Isolierung, kein Schutzleiter (Eurostecker, Zeichen „Quadrat im Quadrat“).
- **III** – nur Schutzkleinspannung.

> Grundlage: DIN EN 50678 / 50699.`},

/* ---------- Normen-Übersicht ---------- */
{id:"nr-ueberblick",kapitel:"normen",titel:"Welche Norm wofür – Überblick",norm:"DIN VDE",inhalt:`Schneller Überblick, welche VDE-Norm für was gilt.

| Norm | Wofür |
| --- | --- |
| DIN VDE 0100 (Gruppe) | Errichten von Niederspannungsanlagen |
| DIN VDE 0100-410 | Schutz gegen elektrischen Schlag (Abschaltzeiten, RCD) |
| DIN VDE 0100-600 | Erstprüfung von Anlagen |
| DIN VDE 0100-722 | Ladeeinrichtungen für Elektrofahrzeuge |
| DIN VDE 0105-100 | Betrieb und Wiederholungsprüfung, 5 Sicherheitsregeln |
| DIN VDE 0100-540 | Schutzleiter, Erdung, Potentialausgleich |
| DIN EN 50678 / 50699 (VDE 0701 / 0702) | Prüfung ortsveränderlicher Geräte |
| DIN EN 60204-1 (VDE 0113-1) | Elektrische Ausrüstung von Maschinen |
| DIN EN 61439 | Verteiler und Schaltgerätekombinationen |
| DIN EN 61557 | Anforderungen an Messgeräte |
| DGUV Vorschrift 3 | Pflicht zur regelmäßigen Prüfung |
| BetrSichV, TRBS 1201 / 1203 | Prüfung von Arbeitsmitteln, befähigte Person |

> Zu den meisten Zeilen gibt es einen eigenen Artikel – einfach oben suchen.`},

{id:"nr-0100-600",kapitel:"normen",titel:"DIN VDE 0100-600 – Erstprüfung",norm:"DIN VDE 0100-600",inhalt:`Regelt die **Erstprüfung** einer neuen oder geänderten Niederspannungsanlage vor der Übergabe.

## Inhalt
- Ablauf **Besichtigen – Erproben – Messen.**
- Welche Messungen durchzuführen sind und wie bewertet wird.
- Dokumentation im Prüfprotokoll.

Gilt bei uns für jede neue Installation und jede Erweiterung, bevor sie an den Kunden geht.

> Grundlage: DIN VDE 0100-600. Wiederholung läuft über DIN VDE 0105-100.`},

{id:"nr-0105-100",kapitel:"normen",titel:"DIN VDE 0105-100 – Betrieb & Wiederholungsprüfung",norm:"DIN VDE 0105-100",inhalt:`Regelt den **sicheren Betrieb** elektrischer Anlagen und die **Wiederholungsprüfung** bestehender Anlagen.

## Inhalt
- Die **fünf Sicherheitsregeln.**
- Arbeiten im spannungsfreien Zustand, in der Nähe und unter Spannung.
- Wiederholungsprüfung bestehender Anlagen (Umfang ähnlich der Erstprüfung).

> Grundlage: DIN VDE 0105-100. Grundlage für unsere DGUV-V3-Prüfungen von Anlagen.`},

{id:"nr-0100-722",kapitel:"normen",titel:"DIN VDE 0100-722 – Ladeeinrichtungen",norm:"DIN VDE 0100-722",inhalt:`Spezielle Anforderungen für **Ladeeinrichtungen für Elektrofahrzeuge** (Wallbox, Ladepark).

## Wichtige Punkte
- Jeder Ladepunkt braucht eigenen Fehlerschutz: **RCD** und Erkennung glatter Gleichfehlerströme (**RCD Typ B** oder **Typ A + RDC-DD 6 mA DC**).
- Eigener Endstromkreis je Ladepunkt.
- Zusätzliche Anforderungen an Leitungsschutz und Schutzpotentialausgleich.

Grundlage unserer Wallbox-Prüfungen in der EVSE-App.

> Grundlage: DIN VDE 0100-722 (zusammen mit 0100-600 für die Prüfung).`},

{id:"nr-0701-0702",kapitel:"normen",titel:"Geräteprüfung – VDE 0701 / VDE 0702",norm:"DIN EN 50678 (VDE 0701), DIN EN 50699 (VDE 0702)",inhalt:`Prüfung **ortsveränderlicher** elektrischer Geräte (Geräte mit Stecker). Seit 2021 gelten die europäischen Normen – sie haben die alte DIN VDE 0701-0702 ersetzt.

## Zwei Normen
- **DIN EN 50678 (VDE 0701)** – Prüfung nach **Instandsetzung/Änderung** (Reparatur).
- **DIN EN 50699 (VDE 0702)** – **Wiederholungsprüfung** (regelmäßig, Grundlage DGUV V3).

## Ablauf
1. **Sichtprüfung**
2. **Messungen** je nach Schutzklasse (Schutzleiter, Isolation, Ableit-/Berührungsstrom)
3. **Funktionsprüfung**
4. **Dokumentation** im Prüfprotokoll

Nach bestandener Prüfung: **E-CHECK-Plakette** mit nächstem Termin.

> Details siehe „Geräteprüfung nach Schutzklasse“ und „Geräteprüfung: Grenzwerte“. Elektro Irrgang darf die E-CHECK-Plakette verwenden.`},

/* ---------- Grenzwerte & Tabellen ---------- */
{id:"nr-geraete-grenz",kapitel:"grenzwerte",titel:"Geräteprüfung: Grenzwerte je Schutzklasse",norm:"DIN EN 50678 / 50699",inhalt:`| Schutzklasse | Schutzleiter R | Isolation (500 V DC) | Ableit-/Berührungsstrom |
| --- | --- | --- | --- |
| I | ≤ 0,3 Ω (+0,1 Ω je 7,5 m, max. 1,0 Ω) | ≥ 1 MΩ (Heizung ≥ 0,3 MΩ) | Schutzleiterstrom ≤ 3,5 mA (Heizung 1 mA/kW, max. 10 mA) |
| II | – | ≥ 2 MΩ | Berührungsstrom ≤ 0,5 mA |
| III | – | ≥ 0,25 MΩ | – |

> Grundlage: DIN EN 50678 (VDE 0701) / DIN EN 50699 (VDE 0702). Nicht einschaltbare Geräte: Isolation ersatzweise ≥ 2 MΩ. Bitte gegenprüfen.`},

{id:"nr-rcd-zeiten",kapitel:"grenzwerte",titel:"RCD: Auslösezeiten & -ströme",norm:"DIN VDE 0100-410",inhalt:`Richtwerte für die Bewertung der RCD-Prüfung.

## Auslösestrom
| Prüfung | Soll |
| --- | --- |
| steigender Prüfstrom | Auslösung zwischen 0,5 × I_ΔN und I_ΔN |

## Auslösezeit (allgemeine RCD, Typ A/AC)
| Prüfstrom | maximale Auslösezeit |
| --- | --- |
| I_ΔN | ≤ 300 ms |
| 5 × I_ΔN | ≤ 40 ms |

> Für selektive RCD (Typ S) gelten längere Zeiten. Grundlage: DIN VDE 0100-410 – bitte gegenprüfen.`},

{id:"nr-iso-werte",kapitel:"grenzwerte",titel:"Isolationswiderstand: Prüfspannung & Mindestwert",norm:"DIN VDE 0100-600",inhalt:`| Stromkreis | Prüfspannung (DC) | Mindestwert |
| --- | --- | --- |
| SELV / PELV | 250 V | 0,5 MΩ |
| bis 500 V (230/400 V) | 500 V | 1,0 MΩ |
| über 500 V | 1000 V | 1,0 MΩ |

> Vor der Messung empfindliche Verbraucher und Überspannungsableiter trennen. Grundlage: DIN VDE 0100-600.`},

{id:"nr-zs",kapitel:"grenzwerte",titel:"Schleifenimpedanz: zulässige Z_s-Werte",norm:"DIN VDE 0100-410",inhalt:`Z_s zulässig = U_0 / I_a (U_0 = 230 V). Richtwerte für **Leitungsschutzschalter Typ B** bei 0,4 s Abschaltung (I_a = 5 × I_n).

| LS Typ B | I_a (5 × I_n) | Z_s zulässig (ca.) |
| --- | --- | --- |
| B10 | 50 A | 4,6 Ω |
| B13 | 65 A | 3,5 Ω |
| B16 | 80 A | 2,87 Ω |
| B20 | 100 A | 2,3 Ω |
| B25 | 125 A | 1,84 Ω |
| B32 | 160 A | 1,44 Ω |

> Für Typ C gilt I_a = 10 × I_n (kleinere zulässige Z_s). Das Messgerät rechnet den Wert meist selbst. Grundlage: DIN VDE 0100-410 – bitte gegenprüfen.`},

{id:"nr-querschnitt",kapitel:"grenzwerte",titel:"Leitungsquerschnitt & Absicherung (Orientierung)",norm:"DIN VDE 0298-4",inhalt:`Grobe Orientierung für **NYM, Verlegeart C** (auf/unter Putz), Kupfer, bei normalen Bedingungen. Die genaue Strombelastbarkeit hängt von Verlegeart, Häufung und Temperatur ab.

| Querschnitt | übliche Absicherung |
| --- | --- |
| 1,5 mm² | B16 A |
| 2,5 mm² | B20 A (häufig B16) |
| 4 mm² | B25 A |
| 6 mm² | B32 A |
| 10 mm² | B40–50 A |

> ! Keine pauschale Regel – im Zweifel nach DIN VDE 0298-4 auslegen (Verlegeart, Häufung, Umgebungstemperatur, Spannungsfall). Grundlage: DIN VDE 0298-4.`},

/* ===== Ausbau 08.12.2026 aus dem Lehrgangsmaterial (eigene Texte, Werte gegengeprüft) ===== */

/* ---------- Kapitel Maschinen ---------- */
{id:"nr-m-ueberblick",kapitel:"maschinen",titel:"Maschinen prüfen – was gilt?",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18.1"],["BetrSichV","§ 3, § 14"],["DGUV Vorschrift 3","§ 5"],["DIN VDE 0105-100/A1","Abschnitt 5.3.3.101"]],inhalt:`Die DIN EN 60204-1 (VDE 0113-1) regelt die **elektrische Ausrüstung von Maschinen**. Sie ist eine **Herstellernorm**: Wer eine Maschine baut oder umbaut, prüft sie damit einmal vor der Auslieferung (Erstprüfung). Seit Juni 2026 gilt die neue Ausgabe.

## Was ist eine Maschine?
Eine Maschine ist ein Verbraucher mit mindestens einem beweglichen Teil – zum Beispiel Werkzeugmaschinen, Pumpen, Kompressoren, Fördertechnik, Hebezeuge, Lüftungs- und Kälteanlagen, Verpackungs- und Lebensmittelmaschinen. Eine scharfe Grenze zwischen Gerät, Maschine und Anlage gibt es nicht. Entscheidend ist, **welche Schutzmaßnahmen** verbaut sind – danach richtet sich der Prüfablauf.

## Erstprüfung (Hersteller)
Abschnitt 18 der Norm listet die Prüfschritte. Gibt es für die Maschine keine eigene Produktnorm, sind diese Punkte **immer** dran:
1. Elektrische Ausrüstung stimmt mit der technischen Dokumentation überein (Schaltplan, Beschriftung, Warnschilder)
2. **Prüfung 1:** Schutzleitersystem durchgängig
3. **Prüfung 2:** Bedingungen für die automatische Abschaltung erfüllt
4. Funktionsprüfung

Je nach Maschine kommen dazu: Isolationswiderstand, Spannungsprüfung, Schutz gegen Restspannung und die Anforderungen bei Ableitströmen über 10 mA.

## Wiederholungsprüfung (Betreiber)
Zur Wiederholungsprüfung sagt die VDE 0113-1 **nichts**. Die Pflicht kommt aus der **Betriebssicherheitsverordnung** und der **DGUV Vorschrift 3**. Technisch prüft man ortsfest angeschlossene Maschinen nach **DIN VDE 0105-100/A1**, steckerfertige nach **DIN EN 50699**. Welche Prüfschritte sinnvoll sind, legt der Prüfer fest.

> Eine Wiederholungsprüfung ist **keine Wiederholung der Erstprüfung**. Die Erstprüfung sucht Fehler aus Planung und Bau, die Wiederholungsprüfung sucht Schäden aus Betrieb, Verschleiß und Umbauten.

> ! Wer eine Maschine wesentlich verändert (zum Beispiel Steuerung tauschen, Leistung erhöhen, Schutzeinrichtungen ändern), kann rechtlich zum Hersteller werden. Dann gilt wieder die volle Erstprüfung – im Zweifel vorher mit dem Meister klären.`},

{id:"nr-m-pe",kapitel:"maschinen",titel:"Prüfung 1: Schutzleiter durchgängig",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18.2.2"],["DIN VDE 0100-600","Tabelle NA.4 (Leiterwiderstände)"]],inhalt:`Prüfung 1 zeigt, dass jeder relevante Körper der Maschine **sicher mit dem Schutzleiter verbunden** ist. Sie kommt immer zuerst – erst danach darf unter Spannung gemessen werden.

[[maschinepe]]

## So wird gemessen
- Maschine **ausgeschaltet** und freigeschaltet
- Messstrom mindestens **0,2 A bis etwa 10 A**, aus einer Quelle mit 24 V (SELV)
- von der **PE-Klemme der Einspeisung** zu jedem relevanten Punkt: Motorgehäuse, Gestell, Schaltschranktür, Montageplatte, Bedienpult
- Kontaktstellen sauber machen – Farbe und Rost verfälschen den Wert
- Größerer Messstrom gibt genauere Werte

## Welcher Wert ist in Ordnung?
Die Norm gibt **keinen festen Grenzwert** vor. Der gemessene Wert muss zum erwarteten Wert passen – also vorher ausrechnen:

R = Länge × Widerstandsbelag

Beispiel: 20 m Schutzleiter mit 4 mm² → 20 m × 4,74 mΩ/m = 94,8 mΩ, also rund **0,09 Ω** plus Übergangswiderstände. Werte für andere Querschnitte stehen unter „Kupfer: Leiterwiderstand je Meter“.

## Typische Fehler
- **Parallelwege**: Das Maschinenbett, Kabelwannen oder Rohre leiten mit. Der Messwert sieht gut aus, obwohl der eigentliche Schutzleiter unterbrochen sein kann. Das Maschinenbett zählt **nicht** als Schutzleiter.
- **Temperatur**: Warme Leitungen haben mehr Widerstand – etwa 0,4 % je Grad. Eine im Winter bei 0 °C abgenommene Maschine zeigt im Sommer bei 50 bis 70 °C Leitertemperatur 20 bis 28 % höhere Werte.
- PE-Kabelschuh auf lackierte Fläche geschraubt, lockere Schraube, fehlende Kennzeichnung – das findet oft schon die Besichtigung.

> Tipp: Messpunkte an der Maschine dauerhaft markieren (E1, E2, E3 …) und die Werte der Erstprüfung im Protokoll mitführen. Dann sieht man bei jeder Wiederholungsprüfung sofort, ob sich etwas verändert hat.`},

{id:"nr-m-schleife",kapitel:"maschinen",titel:"Prüfung 2: Fehlerschleife & Abschaltzeit",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18.2.3, Anhang A (Tabelle A.1)"],["DIN VDE 0100-410","Abschaltzeiten"],["DIN EN 61557-3","Messgerät Schleifenimpedanz"]],inhalt:`Prüfung 2 zeigt, dass die vorgeschaltete Sicherung bei einem Körperschluss **schnell genug abschaltet**. Dafür muss der Fehlerstrom groß genug sein – und das hängt an der Schleifenimpedanz Z_s.

[[maschineschleife]]

## Bedingung an Maschinen
Z_s ≤ ⅔ × U_0 / I_a

- **U_0** = Spannung gegen Erde (230 V)
- **I_a** = Strom, bei dem die Schutzeinrichtung in der geforderten Zeit sicher auslöst
- Der Faktor **⅔** ist ein Sicherheitszuschlag: Im Fehlerfall werden die Leiter warm und ihr Widerstand steigt.

## Beispiel LS C20
I_a = 10 × 20 A = 200 A
U_0 / I_a = 230 V / 200 A = 1,15 Ω
⅔ × 1,15 Ω = 0,7667 Ω → Z_s darf höchstens **0,77 Ω** sein.

Mit B16 an einer Service-Steckdose: I_a = 5 × 16 A = 80 A → 230 V / 80 A = 2,875 Ω → ⅔ × 2,875 Ω = 1,9167 Ω → höchstens **1,92 Ω**.

> ! Viele Messgeräte rechnen den zulässigen Wert ohne den Faktor ⅔ (so wie bei Hausinstallationen nach VDE 0100-600). Bei Maschinen den Faktor selbst berücksichtigen.

## Abschaltzeiten (TN-System)
| Was wird versorgt | max. Abschaltzeit |
| --- | --- |
| Fest angeschlossene Maschinenteile, weder bewegt noch in der Hand gehalten | 5 s |
| Steckdosen, Handgeräte, tragbare Ausrüstung bei U_0 = 230 V | 0,4 s |
| … bei U_0 = 400 V | 0,2 s |
| … bei U_0 über 400 V | 0,1 s |

## So wird gemessen
- **Erst Prüfung 1** bestehen – sonst steht der Prüfer bei einem Schutzleiterfehler unter Spannung.
- Messung unter Betriebsspannung zwischen **L und PE**, je Schutzeinrichtung an der **ungünstigsten Stelle** (meist am weitesten entfernt).
- Hat der Stromkreis eine **RCD**, ist statt der Schleifenmessung die RCD-Prüfung maßgebend.
- **Frequenzumrichter:** Hinter dem Umrichter lässt sich die Schleife nicht messen. Gemessen wird bis zum Umrichter-Eingang; die Abschaltung auf der Motorseite übernimmt der Umrichter. Dazu müssen die Herstellerangaben vorliegen – fehlen sie, ist das ein Mangel.

> Lässt sich die Abschaltzeit nicht einhalten: schnellere Schutzeinrichtung wählen (zum Beispiel einstellbarer Leistungsschalter statt Sicherung) oder einen zusätzlichen örtlichen Schutzpotentialausgleich herstellen.`},

{id:"nr-m-iso",kapitel:"maschinen",titel:"Isolationswiderstand an Maschinen",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18.3"],["DIN EN 61557-2 (VDE 0413-2)","Messgerät Isolationswiderstand"]],inhalt:`Die Isolationsmessung findet zuverlässig **Montagefehler** und beschädigte Leitungen. An Maschinen ist sie trotzdem eine **Kann-Prüfung** – weil Elektronik die Messspannung oft nicht verträgt und die Messung bei laufender Produktion kaum möglich ist.

[[maschineiso]]

## Sollwerte
- Messspannung **500 V DC**
- zwischen den **Leitern der Hauptstromkreise** und dem **Schutzleitersystem**
- Sollwert mindestens **1 MΩ** – in der Praxis liegt der Wert meist über dem Messbereichsende
- Für einzelne Teile wie Stromschienen, Schleifleitungen oder Schleifringe lässt die Norm einen niedrigeren Mindestwert zu – Wert in der Norm nachlesen.

## Vorbereitung
1. Maschine freischalten und gegen Wiedereinschalten sichern
2. Sicherungen ziehen, **N auftrennen**
3. **Umrichter, Elektronik und Überspannungsableiter abklemmen** – sie vertragen 500 V DC nicht oder verfälschen den Wert
4. Aktive Leiter brücken und gegen PE messen
5. Nach der Messung: alles wieder anklemmen und die Brücke entfernen

> ! Nach der Messung kann die Leitung noch geladen sein. Gute Prüfgeräte entladen selbst – trotzdem erst anfassen, wenn die Anzeige auf null ist.

## Wenn die Maschine nicht abgeschaltet werden darf
Dann ist die **Differenzstrommessung** die Alternative – siehe „Differenzstrom statt Isolationsmessung“.`},

{id:"nr-m-spannung",kapitel:"maschinen",titel:"Spannungsprüfung & Restspannung",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18.4 (Spannungsprüfung)"],["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 6.2.4 und 18.5 (Restspannung)"],["DIN EN 50191 (VDE 0104)","Prüfplatz Hochspannung"]],inhalt:`## Spannungsprüfung (Hochspannungsprüfung)
Sie gehört zur **Erstprüfung beim Hersteller** – bei Wiederholungsprüfungen kommt sie praktisch nicht vor.

- Prüfspannung: **doppelte Bemessungsspannung oder 1000 V**, je nachdem, was größer ist
- 50 Hz, Prüftransformator mit mindestens 500 VA
- zwischen den Leitern der Hauptstromkreise und dem Schutzleitersystem
- etwa **1 Sekunde** – es darf kein Überschlag oder Durchschlag auftreten
- Bauteile, die dafür nicht ausgelegt sind (zum Beispiel Überspannungsableiter), vorher abklemmen. Baugruppen, die nach ihrer eigenen Produktnorm schon geprüft sind, dürfen abgeklemmt bleiben.

> ! Nur an einem **Prüfplatz nach DIN EN 50191 (VDE 0104)** und nur mit Unterweisung. Das ist Hochspannung – kein Messen nebenbei.

## Schutz gegen Restspannung
Kondensatoren (zum Beispiel im Zwischenkreis eines Umrichters) halten nach dem Ausschalten noch Spannung.

- Aktive Teile mit mehr als 60 V müssen **innerhalb von 5 s auf 60 V oder weniger** entladen sein.
- Werden beim Ziehen eines **Steckers** Kontakte frei (zum Beispiel Steckerstifte): **innerhalb von 1 s**. Sonst müssen die Kontakte fingersicher sein (IP2X bzw. IPXXB).
- Ausgenommen sind Bauteile mit sehr kleiner gespeicherter Ladung (bis 60 µC).
- Geht die schnelle Entladung nicht, ohne die Funktion zu stören: **dauerhafter Warnhinweis** am Gehäuse mit der nötigen Wartezeit.

## So wird gemessen
Versorgung abschalten bzw. Stecker ziehen und nach 1 s bzw. 5 s die Spannung an den aktiven Teilen messen.

> Umrichter haben oft Wartezeiten von **mehreren Minuten** – das Warnschild am Gerät gilt. Vor dem Arbeiten immer selbst Spannungsfreiheit feststellen.`},

{id:"nr-m-funktion",kapitel:"maschinen",titel:"Funktionsprüfung & Not-Halt",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18.6 (Funktionsprüfung)"],["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 9.2 (Stopp-Kategorien)"],["DIN EN ISO 13850","Not-Halt"]],inhalt:`Die Funktionsprüfung ist der letzte Schritt jeder Maschinenprüfung. Geprüft werden nicht nur die Betriebsfunktionen, sondern vor allem die **Sicherheitsfunktionen**.

## Was dazugehört
- Steuerung und Abläufe, **Drehrichtung** der Motoren
- **Verriegelungen** und Schutztüren
- **Hauptschalter** (abschließbar, trennt alle aktiven Leiter)
- **Not-Halt** an jeder Befehlsstelle
- Schlüsselschalter, Betriebsartenwahl, Zweihandschaltung
- Erdschluss- bzw. Isolationsüberwachung
- **RCDs**: Prüftaste und Messung von Auslösestrom und -zeit
- Steckdosen an der Maschine (zum Beispiel für die Reinigung): bis 32 A mit **RCD 30 mA**

## Not-Halt oder Not-Aus?
| | Not-Halt | Not-Aus |
| --- | --- | --- |
| Zweck | Gefährliche **Bewegung** stoppen | **Elektrische** Energie abschalten |
| Typischer Einsatz | Maschine, Förderband, Roboter | Elektrische Gefährdung, zum Beispiel Galvanik |
| Wirkung | Stopp-Kategorie 0 oder 1 | Abschalten der Versorgung |

## Stopp-Kategorien
- **0** – Energie sofort weg, Maschine läuft ungesteuert aus
- **1** – Maschine wird gesteuert gebremst, danach Energie weg
- **2** – gesteuert gebremst, Energie bleibt an (für Not-Halt **nicht** zulässig)

## Worauf achten
- Not-Halt-Taster **rot auf gelbem Grund**, gut erreichbar
- Nach dem Entriegeln darf die Maschine **nicht von selbst** wieder anlaufen – erst ein bewusster Startbefehl
- Bei mehreren Maschinen klar sein, welcher Not-Halt welche Maschine stoppt

> Wie oft der Not-Halt geprüft wird, legt der Betreiber in der Gefährdungsbeurteilung fest. Ein Fachartikel aus dem Lehrgang empfiehlt spätestens alle 3 Monate – das ist eine Empfehlung, keine Normvorgabe.`},

{id:"nr-m-wiederholung",kapitel:"maschinen",titel:"Wiederholungsprüfung an Maschinen",norm:"DIN VDE 0105-100/A1, BetrSichV",stellen:[["DIN VDE 0105-100/A1","Abschnitt 5.3.3.101 (Wiederkehrende Prüfungen)"],["BetrSichV","§ 14 (Prüfung, Dokumentation)"],["TRBS 1201","Prüfungen von Arbeitsmitteln"],["DGUV Vorschrift 3","§ 5, Tabelle 1A"]],inhalt:`Bei Irrgang ist das der Normalfall: Die Maschine läuft schon, wir prüfen wiederkehrend. Grundlage ist nicht die VDE 0113-1, sondern **BetrSichV**, **DGUV Vorschrift 3** und technisch die **DIN VDE 0105-100/A1**.

## Vorbereitung
1. **Unterlagen besorgen**: Schaltplan, Protokoll der Erstprüfung, Herstellerangaben (bei Umrichtern unbedingt). Fehlen sie, erst eine **Vorabuntersuchung**: Besichtigen, Zustand bewerten, Stichproben.
2. **Schnittstelle festlegen**: Wo hört die Gebäudeinstallation auf, wo fängt die Maschine an? Meist die Netztrenneinrichtung bzw. der Hauptschalter.
3. Mit dem Betreiber klären: Darf die Maschine abgeschaltet werden, wann und wie lange?

## Ablauf
1. **Besichtigen**: Warnschilder, Abdeckungen, Leitungen, PE-Anschlüsse, Klemmen, Einstellwerte von Motorschutz und Leistungsschalter
2. **Schutzleiter** durchgängig (Prüfung 1)
3. **Schleifenimpedanz** – ohne Umrichter bis zum Motor, mit Umrichter bis zum Maschinenverteiler bzw. Umrichter-Eingang
4. **Isolation**, wenn freischaltbar – sonst **Differenzstrom**
5. **RCDs** prüfen (Steckdosen an der Maschine)
6. **Funktionsprüfung**, Not-Halt
7. Optional: Anschlussklemmen mit Drehmoment nachziehen (nur spannungsfrei!) oder Thermografie

> ! Klemmen **unter Spannung** nachziehen ist Arbeiten unter Spannung – das braucht eine eigene Ausbildung. Spannungsfrei nachziehen oder per Thermografie prüfen.

## Wenn nicht abgeschaltet werden darf
Spannungen an der Schnittstelle messen: L–L, L–N, L–PE und **N–PE**. Liegt N–PE deutlich über etwa 3 V, stimmt im Netz etwas nicht (zum Beispiel PEN-Probleme, Oberschwingungen) – genauer untersuchen. Dazu Differenzstrom mit der Zange messen.

## Prüffrist
Legt der Betreiber in der **Gefährdungsbeurteilung** fest. Orientierung: DGUV Vorschrift 3, Tabelle 1A – ortsfeste Anlagen und Betriebsmittel **4 Jahre**, in Räumen besonderer Art **1 Jahr**.

## Dokumentation (BetrSichV § 14)
Mindestens: **Art** der Prüfung, **Umfang**, **Ergebnis**, **Name und Unterschrift** des Prüfers. Dazu alle Messwerte – damit man beim nächsten Mal vergleichen kann – und Empfehlungen für Reparaturen.`},

{id:"nr-m-ableit",kapitel:"maschinen",titel:"Betriebsbedingte Ableitströme",norm:"DIN EN 60204-1 (VDE 0113-1), DIN VDE 0100-530",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 8.2.6"],["DIN VDE 0100-530","Auswahl von RCDs, Ableitströme"],["DIN EN 50699 (VDE 0702)","Schutzleiterstrom an Geräten"]],inhalt:`Der Schutzleiter ist **nicht stromlos**. Auch eine völlig intakte Maschine schickt im Betrieb ständig einen kleinen Strom über den PE – den betriebsbedingten Ableitstrom.

[[ableitstrom]]

## Woher er kommt
- **Netzfilter** (Entstörfilter): Kondensatoren von L und N gegen PE
- **Schaltnetzteile, Umrichter, USV** – sie erzeugen hochfrequente Anteile
- **Leitungen** selbst: Zwischen den Adern und dem PE wirkt eine Kapazität. Als Faustwert fließt bei 230 V etwa **1 mA je 100 m** Leitung.
- Geschirmte Motorleitungen hinter einem Umrichter – je länger, desto mehr

## Warum das wichtig ist
- **Schutzleiter unterbrochen:** Der Ableitstrom fließt dann über das Gehäuse und über den Menschen, der es berührt. Bei hohen Ableitströmen ist das gefährlich.
- **RCD löst grundlos aus:** Die Ableitströme aller Verbraucher hinter einer RCD addieren sich. Faustregel: Die Summe sollte unter **30 % des Bemessungsfehlerstroms** bleiben – bei einer 30-mA-RCD also unter 9 mA.
- **Umrichter** erzeugen glatte Gleichfehlerströme und hochfrequente Ströme. Davor gehört eine RCD **Typ F** (einphasig) oder **Typ B** (dreiphasig). Eine Typ-B-RCD darf nicht hinter einer Typ-A- oder Typ-F-RCD sitzen.

## Grenzwerte zur Orientierung
- Geräte allgemein: Schutzleiterstrom höchstens **3,5 mA**
- Heizgeräte über 3,5 kW: **1 mA je kW**, höchstens 10 mA
- Über **10 mA**: besondere Schutzleiter-Ausführung nötig – siehe „Ableitströme über 10 mA“

> Ableitströme misst man mit einer empfindlichen Zange um alle aktiven Leiter (Differenzstrom) oder direkt im PE. Wichtig ist der **Verlauf**: Steigt der Wert von Prüfung zu Prüfung, lässt die Isolation nach.`},

{id:"nr-m-pe10",kapitel:"maschinen",titel:"Ableitströme über 10 mA: verstärkter Schutzleiter",norm:"DIN VDE 0100-540, DIN EN 60204-1",stellen:[["DIN VDE 0100-540 (VDE 0100-540)","Abschnitt 543.7"],["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 8.2.6"]],inhalt:`Fließt im Betrieb mehr als **10 mA** über den Schutzleiter, darf der PE auf keinen Fall abreißen. Deshalb verlangen die Normen für fest angeschlossene Verbraucher einen besonders sicheren Schutzleiter.

## Eine dieser Lösungen
1. Schutzleiter mit mindestens **10 mm² Cu** (oder 16 mm² Al) auf der ganzen Länge
2. Bei kleinerem Querschnitt: ein **zweiter, unabhängiger Schutzleiter** mit mindestens gleichem Querschnitt bis zu der Stelle, ab der 10 mm² erreicht sind – mit **eigener Anschlussklemme** am Gerät
3. Nach VDE 0113-1 zusätzlich möglich: **automatisches Abschalten**, wenn der Schutzleiter unterbrochen wird (Schutzleiterüberwachung)

## Kennzeichnung
Neben dem PE-Anschluss ein Warnhinweis, sinngemäß: **„Hoher Ableitstrom – vor dem Netzanschluss Schutzleiter anschließen“**.

## Für die Prüfung
- Beide Schutzleiter **einzeln** messen – sonst täuscht der zweite Weg einen intakten PE vor.
- Geräte mit dem Hinweis „Hoher Ableitstrom“ nur durch **erfahrene Elektrofachkräfte** prüfen lassen.
- An Geräten mit zulässigen Schutzleiterströmen über 3,5 mA auf die besondere Schutzleiterverbindung und den Warnhinweis achten.

> Mehrere Verbraucher mit hohem Ableitstrom gehören nicht hinter eine gemeinsame 30-mA-RCD – sonst löst sie dauernd aus.`},

{id:"nr-m-differenz",kapitel:"maschinen",titel:"Differenzstrom statt Isolationsmessung",norm:"DIN VDE 0105-100/A1",stellen:[["DIN VDE 0105-100/A1","Abschnitt 5.3.3.101, Anhang NC"],["DIN EN 61557-13","Differenzstrom-Messzange"],["DIN EN 62020 (VDE 0663)","Differenzstrom-Überwachungsgeräte (RCM)"]],inhalt:`Viele Maschinen dürfen für eine Isolationsmessung nicht abgeschaltet werden. Seit 2017 erlaubt die DIN VDE 0105-100/A1 bei wiederkehrenden Prüfungen ausdrücklich, stattdessen den **Differenzstrom** zu messen oder dauerhaft zu überwachen.

[[maschinezange]]

## Messung mit der Zange
- Zange nach **DIN EN 61557-13** (empfindlicher mA-Bereich)
- an der Einspeisung um **alle aktiven Leiter**: L1, L2, L3 und N – **nicht** um den PE
- Die Maschine muss **laufen**, damit alle Teile unter Spannung stehen
- Messwert mit Datum dokumentieren und mit den letzten Prüfungen vergleichen
- Messstelle markieren (zum Beispiel Aufkleber im Schaltschrank), damit immer an der gleichen Stelle gemessen wird

## Dauerhafte Überwachung (RCM)
Ein Differenzstrom-Überwachungsgerät (RCM) misst ständig. Voraussetzungen, damit es die Isolationsmessung ersetzt:
- Es ist **dauernd** eingeschaltet.
- Beim Überschreiten des Grenzwerts kommt **sofort eine Meldung**.
- Eine **Elektrofachkraft bewertet** die Meldung und veranlasst Maßnahmen.
- Die überwachten Stromkreise wurden mindestens **einmal** mit der Isolationsmessung geprüft (in der Regel bei der Erstprüfung).

## Vorteil
Ein schleichender Isolationsfehler fällt auf, **bevor** es zum Ausfall kommt – ganz ohne Produktionsstopp.

> Der Differenzstrom ist **kein Isolationswiderstand**. Er sagt etwas über den Zustand im Betrieb, aber nichts über Stromkreise, die gerade ausgeschaltet sind. Deshalb immer im typischen Betriebszustand messen.`},

{id:"nr-m-pa",kapitel:"maschinen",titel:"Potentialausgleich an Maschinen (Stand 2026)",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 8.2 (Schutzleitersystem)"],["DKE-Normenauslegung 2023","Einbeziehung von Körpern und leitfähigen Teilen in den Potentialausgleich"]],inhalt:`Der Schutzpotentialausgleich sorgt dafür, dass zwischen gleichzeitig berührbaren Teilen **keine gefährliche Spannung** entsteht. Gegen Spannung zwischen zwei Teilen hilft keine Sicherung – nur der Potentialausgleich.

## Was zum Schutzleitersystem gehört
- PE-Klemme(n) der Einspeisung
- die Schutzleiter in der Maschine
- die **Körper** der elektrischen Betriebsmittel
- leitfähige Konstruktionsteile der elektrischen Ausrüstung (zum Beispiel die Montageplatte)
- leitfähige Konstruktionsteile der Maschine, **die für den Schutzpotentialausgleich verwendet werden**

## Neu in der Ausgabe 2026
Bisher hieß es „leitfähige Teile der Maschine“ – das wurde oft so gelesen, dass **alles** Metall angeschlossen werden muss. Jetzt ist klar: Nicht jedes leitfähige Teil muss automatisch in den Potentialausgleich. Entscheidend ist, ob es ein **fremdes Potential** einschleppen kann.

## Nicht als Schutzleiter benutzen
Diese Teile dürfen angeschlossen sein, ersetzen aber **keinen** Schutzleiter:
- Kabelkanäle, Kabelwannen, Kabelpritschen, Tragseile
- Metallrohre der Elektroinstallation
- Kabelschirme und Armierungen
- Rohre mit brennbaren Stoffen
- Schutzzäune, Leitern, Handläufe

## Wann ein Teil dazugehört
- Gilt als **gleichzeitig berührbar**, wenn es weniger als **2,5 m** von der Maschine entfernt ist.
- Kann es ein anderes Potential einführen? Beispiel: Druckluftleitung von einem Kompressor in einem anderen Gebäude mit eigenem Erder, Wasser- oder Lüftungsleitungen aus einer zentralen Anlage. Dann **einbeziehen**.
- Teile, die ohnehin das Potential der Maschine haben (zum Beispiel ein Schutzzaun direkt am Maschinengestell), müssen nicht extra angeschlossen werden.

> Der Schutzpotentialausgleichsleiter zu einem fremden leitfähigen Teil muss mindestens den **halben Querschnitt** des zugehörigen Schutzleiters haben.`},

/* ---------- Kapitel Messen & Prüfen: Geräte und Anlagen ---------- */
{id:"nr-g-ablauf",kapitel:"messen",titel:"Geräteprüfung Schritt für Schritt",norm:"DIN EN 50678 / 50699 (VDE 0701 / 0702)",stellen:[["DIN EN 50699 (VDE 0702)","Wiederholungsprüfung"],["DIN EN 50678 (VDE 0701)","Prüfung nach Instandsetzung"],["DGUV Information 203-070","Ablauf und Prüfprotokoll"]],inhalt:`Die Geräteprüfung läuft immer in der **gleichen Reihenfolge**. Jeder Schritt muss bestanden sein, bevor der nächste kommt. Fällt einer durch, ist die ganze Prüfung nicht bestanden.

## Reihenfolge
1. **Besichtigen**
2. **Schutzleiter** prüfen (nur bei Teilen mit PE)
3. **Isolationswiderstand** messen
4. **Schutzleiterstrom** messen
5. **Berührungsstrom** messen (berührbare leitfähige Teile ohne PE)
6. **Sichere Trennung** bei SELV/PELV nachweisen (Netzteile, Ladegeräte)
7. **Aufschriften** prüfen
8. **Funktionsprüfung**
9. Bewerten und **dokumentieren**

## Vor dem Messen klären
- Ist das Gerät **eindeutig gekennzeichnet**? Eigene Nummer, Barcode oder RFID – die Seriennummer allein reicht nicht.
- Darf es dort benutzt werden, wo es steht? Manche Geräte sind laut Anleitung nur für den Privatbereich.
- Steht das Gerät auf der Liste gefährlicher Produkte (Produktwarnungen der **BAuA**)?
- Welche leitfähigen Teile sind **berührbar** – und welche hängen am PE? Zum Beispiel: Die Bodensohle eines Bügeleisens hängt am PE, eine Gehäuseschraube im Kunststoffgehäuse nicht. Für Schrauben legt die verantwortliche Elektrofachkraft einmal fest, wie sie bewertet werden.

## Isolationsmessung
- Schutzklasse I und II: **500 V DC**, Schutzklasse III: **250 V DC**
- Darf bei **IT-Geräten** und Geräten mit SELV entfallen, wenn die Messspannung schaden würde. Dann müssen die Ableitströme **aktiv** (mit Netzspannung) gemessen werden.
- Schalten Relais oder Elektronik die Verbraucher erst unter Netzspannung zu, erreicht die Isolationsmessung nicht alle Teile – dann ebenfalls aktiv messen.

## Wer darf prüfen
- Nach **Instandsetzung** oder Änderung: Elektrofachkraft
- **Wiederholungsprüfung**: auch elektrotechnisch unterwiesene Person, mit geeignetem Prüfgerät und unter Leitung und Aufsicht einer Elektrofachkraft

> Fest angeschlossene Geräte, die man im Betrieb nicht in der Hand hält, darf die Elektrofachkraft bei der Wiederholungsprüfung auch nach DIN VDE 0105-100 prüfen.`},

{id:"nr-g-fallen",kapitel:"messen",titel:"Geräteprüfung: Praxisfallen",norm:"DIN EN 50699 (VDE 0702)",stellen:[["DIN EN 50699 (VDE 0702)","Messverfahren Schutzleiter-, Berührungsstrom"],["DGUV Information 203-070","Messmethoden (direkt, Differenzstrom, alternativ)"]],inhalt:`Die Messwerte sind nur so gut wie die Messung. Diese Fallen tauchen in der Praxis immer wieder auf.

## Schutzleitermessung
- **Leitung bewegen** während der Messung – besonders am Stecker und an der Geräteeinführung. Schwankt der Wert, ist der PE beschädigt.
- Prüfstrom mindestens **200 mA**. Mit 10 A werden Übergangswiderstände oft „freigebrannt“ – auf empfindlichen Oberflächen kann das Brandspuren hinterlassen.
- **Netzverbund-Messung** an IT-Geräten: Ist eine Datenleitung (Netzwerk, Monitor) angesteckt, führt deren Schirm ebenfalls PE-Potential. Der Messwert sieht gut aus, obwohl der eigentliche Schutzleiter fehlen kann. Für eine sichere Aussage **alle Parallelwege abstecken**.

## Ableitströme
- Bei Schuko-Steckern **beide Polaritäten** messen. Ein Fehler an einer Seite der Heizwendel fällt sonst nur in 50 % der Fälle auf. Der höhere Wert zählt.
- **Direkte Methode** nur, wenn das Gerät **isoliert** steht – sonst fließt ein Teil des Stroms über die Erdverbindung und wird nicht erfasst. Eine fest aufgeschraubte Ständerbohrmaschine zeigt so zu kleine Werte.
- Schalter am Gerät **einschalten**, alle Stufen durchschalten – nur dann liegen alle Teile an Spannung.
- Kleine Werte nicht unterschätzen: 0,157 mA an einem Bügeleisen entsprechen rund **1,46 MΩ** Isolation (230 V / 0,157 mA) – ein intaktes Bügeleisen liegt bei über 300 MΩ.

## Isolation bei Heizgeräten
Heizelemente (Bügeleisen, Lötkolben, Heißluftgebläse) ziehen **Feuchtigkeit**. Ein im Kalten gelagerter Lötkolben zeigte zum Beispiel 14 MΩ, im warmen Raum über 300 MΩ. Mit anliegender Messspannung steigt der Wert oft an. Erst bewerten, wenn sich der Wert stabilisiert hat.

## Grenzwerte, die man kennen sollte
- Schutzleiterstrom allgemein: **3,5 mA**
- Heizgeräte über 3,5 kW mit eingeschalteter Heizung: **1 mA je kW**, höchstens 10 mA
- Berührungsstrom: **0,5 mA**

## Sonstiges
- Abnehmbare Geräteleitungen **getrennt kennzeichnen und prüfen** – sie werden gern an anderen Geräten weiterbenutzt.
- Bei Verlängerungen und Mehrfachsteckdosen ohne Elektronik darf die Ableitstrommessung entfallen – mitmessen schadet aber nicht.`},

{id:"nr-a-besichtigen",kapitel:"messen",titel:"Anlagen besichtigen – Checkliste",norm:"DGUV Information 203-072",stellen:[["DGUV Information 203-072","Checkliste Besichtigung ortsfester Anlagen"],["DIN VDE 0105-100/A1","Abschnitt 5.3.3.101"],["DIN VDE 0100-600","Abschnitt 6.4.2 (Besichtigen)"]],inhalt:`Die Besichtigung findet die meisten Mängel – noch bevor gemessen wird. Diese Punkte gehören mindestens dazu.

## Unterlagen
- Liegt das **Protokoll der letzten Prüfung** vor – mit allen Messwerten?
- Sind Schaltpläne und Dokumentation **vorhanden, aktuell und vollständig**?
- Sind Verteiler, Stromkreise, Sicherungen, Klemmen, N und PE **gekennzeichnet**?

## Zugang
- Lässt sich die Anlage sicher bedienen, warten und prüfen?
- Ist der Fluchtweg frei?
- Sind elektrische Betriebsräume **verschlossen**?

## Schutz gegen elektrischen Schlag
- **Basisschutz**: Abdeckungen, Isolierungen, keine offenen aktiven Teile
- **Fehlerschutz**: Schutzleiter, Erdungsleiter und Potentialausgleichsleiter mit ausreichendem Querschnitt, fest angeschlossen, richtig gekennzeichnet
- Erder (Fundamenterder, Blitzschutz) noch mit der **Haupterdungsschiene** verbunden?
- Metallrohre (Wasser, Gas, Heizung) im Potentialausgleich, Überbrückungen an Wasseruhr und Gaszähler vorhanden?
- PE und L bzw. PE und N **nicht verwechselt**, keine Sicherung und kein Schalter im PE oder PEN
- **Schutzkontakte** der Steckdosen wirksam – nicht verbogen, verschmutzt, korrodiert oder überstrichen
- **Schutzeinrichtungen passend**: Wurde zum Beispiel nachträglich ein Umrichter eingebaut, braucht es oft eine RCD Typ B.

## SELV, PELV, Schutztrennung
- Stromquellen und Steckvorrichtungen noch die richtigen, nicht an andere Spannungen steckbar?
- Bei Schutztrennung nur **ein** Verbraucher, wenn so vorgeschrieben?

## Anlagenschutz
- Leitungen nach **Strombelastbarkeit** und Spannungsfall ausreichend?
- Schutzeinrichtungen richtig **ausgewählt und eingestellt**?
- **IP-Schutzart** passend und noch vorhanden?
- **Brandschottungen** vollständig?
- Spuren von **Überhitzung**: Verfärbungen, Verformungen, Brandgeruch?
- Alle Abdeckungen da, keine **Manipulationen**?
- Sicherheitsausrüstung vorhanden: Schild „Nicht schalten“, Erdungs- und Kurzschließvorrichtung, NH-Aufsteckgriff mit Stulpe, Helm mit Gesichtsschutz?`},

{id:"nr-a-fristen",kapitel:"messen",titel:"Prüffristen nach DGUV V3",norm:"DGUV Vorschrift 3, BetrSichV",stellen:[["DGUV Vorschrift 3","§ 5, Tabellen 1A und 1B"],["BetrSichV","§ 3 Abs. 6, § 14"],["TRBS 1201","Prüfungen von Arbeitsmitteln"],["DGUV Information 203-071","Organisation der Prüfungen"]],inhalt:`Die Prüffrist legt der **Unternehmer in der Gefährdungsbeurteilung** fest (BetrSichV). Die Tabellen der DGUV Vorschrift 3 gelten als bewährte Orientierung – wer sie einhält, ist auf der sicheren Seite.

## Ortsfeste Anlagen und Betriebsmittel (Tabelle 1A)
| Was | Frist | Wer |
| --- | --- | --- |
| Elektrische Anlagen und ortsfeste Betriebsmittel | 4 Jahre | Elektrofachkraft |
| … in Räumen und Anlagen besonderer Art (VDE 0100 Gruppe 700) | 1 Jahr | Elektrofachkraft |
| RCD-Schutz in nichtstationären Anlagen – Wirksamkeit | 1 Monat | EFK oder EuP mit Prüfgerät |
| RCD-Prüftaste in stationären Anlagen | 6 Monate | Benutzer |
| RCD-Prüftaste in nichtstationären Anlagen | arbeitstäglich | Benutzer |

## Ortsveränderliche Betriebsmittel (Tabelle 1B)
- **Richtwert 6 Monate**, auf Baustellen **3 Monate**
- Liegt die **Fehlerquote unter 2 %**, darf die Frist verlängert werden
- Höchstens: auf Baustellen, in Werkstätten und Fertigungsstätten **1 Jahr**, in Büros **2 Jahre**
- Prüfen darf auch eine elektrotechnisch unterwiesene Person mit geeignetem Prüfgerät

## Fehlerquote
Fehlerquote = defekte Geräte ÷ geprüfte Geräte. Beispiel: 3 von 200 Geräten fallen durch → 3 ÷ 200 = 1,5 % → Frist reicht. 9 von 200 → 4,5 % → Frist verkürzen.

## Ständige Überwachung
Werden ortsfeste Anlagen ständig von Elektrofachkräften instand gehalten **und** messtechnisch überwacht (zum Beispiel Isolationsüberwachung), kann das die Wiederholungsprüfung ersetzen. Für ortsveränderliche Geräte gilt das nicht.

> Fälligkeiten nach BetrSichV werden mit Monat und Jahr angegeben.`},

/* ---------- Kapitel Arbeitsschutz & Recht ---------- */
{id:"nr-r-qualifikation",kapitel:"arbeitsschutz",titel:"Wer darf was? EFK, EuP und befähigte Person",norm:"DGUV Vorschrift 3, TRBS 1203, DIN VDE 1000-10",stellen:[["DGUV Vorschrift 3","§ 2 (Begriffe)"],["BetrSichV","§ 2 Abs. 6 (befähigte Person)"],["TRBS 1203","Zur Prüfung befähigte Personen"],["DIN VDE 1000-10","Anforderungen an Personen in der Elektrotechnik"]],inhalt:`## Elektrofachkraft (EFK)
Hat eine **elektrotechnische Ausbildung**, Kenntnisse und Erfahrung und kennt die einschlägigen Bestimmungen. Damit kann sie die übertragenen Arbeiten **beurteilen** und mögliche **Gefahren erkennen**.

## Elektrotechnisch unterwiesene Person (EuP)
Wurde von einer Elektrofachkraft über ihre Aufgaben und die Gefahren bei falschem Verhalten **unterwiesen**, gegebenenfalls angelernt. Arbeitet **unter Leitung und Aufsicht** einer EFK.

## Elektrofachkraft für festgelegte Tätigkeiten (EFKffT)
Darf nur ganz bestimmte, festgelegte Arbeiten ausführen – zum Beispiel Geräte eines Typs anschließen. Ausbildung nach DGUV Grundsatz 303-001.

## Zur Prüfung befähigte Person
Begriff aus der **BetrSichV**: hat durch Berufsausbildung, Berufserfahrung und **zeitnahe berufliche Tätigkeit** die nötigen Fachkenntnisse. Für elektrische Prüfungen beschreibt die **TRBS 1203**, was dazugehört: elektrotechnische Ausbildung, Erfahrung mit Errichtung und Prüfung, laufende Praxis und Fortbildung.

## Verantwortliche Elektrofachkraft (VEFK)
Trägt die **Fach- und Aufsichtsverantwortung** für den elektrotechnischen Bereich eines Betriebs (DIN VDE 1000-10).

## Wer prüft was
| Prüfung | Wer |
| --- | --- |
| Anlagen, ortsfeste Betriebsmittel, Maschinen | EFK bzw. befähigte Person |
| Geräte nach Instandsetzung | EFK |
| Geräte – Wiederholungsprüfung | auch EuP mit Prüfgerät, unter Leitung und Aufsicht einer EFK |
| Geräte mit „Hoher Ableitstrom“ | erfahrene EFK |

> Auszubildende gelten in der Regel noch nicht als Elektrofachkraft. Sie prüfen unter Leitung und Aufsicht – das Protokoll unterschreibt die verantwortliche Fachkraft.`},

{id:"nr-r-recht",kapitel:"arbeitsschutz",titel:"Gesetz, Vorschrift, Norm – was ist verbindlich?",norm:"ArbSchG, BetrSichV, DGUV, DIN VDE",stellen:[["Arbeitsschutzgesetz (ArbSchG)","§§ 3–5"],["Betriebssicherheitsverordnung (BetrSichV)","§§ 3, 4, 14"],["Energiewirtschaftsgesetz (EnWG)","§ 49"],["Produktsicherheitsgesetz (ProdSG)","9. ProdSV (Maschinen)"]],inhalt:`Im Elektrobereich greifen viele Regelwerke ineinander. Wichtig ist, **wie verbindlich** sie jeweils sind.

## Von oben nach unten
| Ebene | Beispiele | Verbindlich? |
| --- | --- | --- |
| EU-Recht | Maschinenverordnung, Niederspannungsrichtlinie | ja (Verordnung direkt, Richtlinie über deutsches Gesetz) |
| Gesetze | ArbSchG, ProdSG, EnWG | ja |
| Verordnungen | BetrSichV, ArbStättV, NAV, 1. und 9. ProdSV | ja |
| Unfallverhütungsvorschriften | DGUV Vorschrift 1, DGUV Vorschrift 3 | ja, für Mitgliedsbetriebe |
| Technische Regeln | TRBS 1201, TRBS 1203 | Vermutungswirkung |
| DGUV Regeln und Informationen | DGUV I 203-070, 203-072 | Hilfe zur Umsetzung |
| Normen | DIN VDE 0100, 0105, 0113, DIN EN 50699 | privat, aber anerkannte Regeln der Technik |

## Normen sind keine Gesetze – aber fast
- DIN- und VDE-Normen sind **private Regelwerke**. Verbindlich werden sie durch einen Vertrag oder wenn ein Gesetz auf sie verweist.
- **Vermutungswirkung**: Wer die Norm einhält, bei dem wird vermutet, dass er richtig gearbeitet hat. Das EnWG regelt das ausdrücklich für die VDE-Bestimmungen.
- Vor Gericht gelten Normen als **Sorgfaltsmaßstab**. Wer davon abweicht, muss beweisen, dass seine Lösung mindestens genauso sicher ist.

## Stand der Technik
Die BetrSichV verlangt den **Stand der Technik** – das kann über eine ältere Norm hinausgehen. Normen sind das Mindestmaß, nicht die Obergrenze.

> Bei rechtlichen Fragen im Einzelfall: Meister oder Chef fragen. Dieser Artikel ist keine Rechtsberatung.`},

{id:"nr-r-haftung",kapitel:"arbeitsschutz",titel:"Haftung: Wer unterschreibt, steht dafür ein",norm:"BGB, StGB, BetrSichV",stellen:[["BGB","§ 276 (Fahrlässigkeit), § 823 (Schadensersatz)"],["BetrSichV","§ 14 (Prüfung durch befähigte Person)"]],inhalt:`Mit der Unterschrift unter einem Prüfprotokoll bestätigst du, dass die Anlage oder das Gerät zum Zeitpunkt der Prüfung **sicher** war. Passiert danach ein Unfall, wird genau dieses Protokoll angeschaut.

## Zwei Arten von Haftung
- **Strafrecht**: Bestrafung, zum Beispiel wegen fahrlässiger Körperverletzung oder fahrlässiger Tötung.
- **Zivilrecht**: Schadensersatz – aus dem Vertrag mit dem Kunden oder weil jemand geschädigt wurde.

## Fahrlässig heißt
Die **im Verkehr erforderliche Sorgfalt** nicht beachtet. Für Prüfer heißt das: so prüfen, wie es eine gewissenhafte Fachkraft nach den anerkannten Regeln der Technik tun würde.

## Was dich schützt
- Nur prüfen, wofür du **befähigt** bist – sonst ablehnen und das dem Vorgesetzten sagen.
- Prüfablauf nach Norm einhalten und **alle Messwerte dokumentieren**.
- Mängel klar ins Protokoll schreiben und dem Auftraggeber mitteilen – mit Unterschrift, dass er sie erhalten hat.
- Was du **nicht** geprüft hast (zum Beispiel weil die Maschine nicht abgeschaltet werden durfte), ausdrücklich ins Protokoll schreiben.

## Wer bestimmt den Prüfablauf?
Der **Prüfer**, der unterschreibt. Vorgesetzte oder Sachverständige (zum Beispiel vom TÜV) dürfen Vorschläge machen oder Bedenken äußern, aber den Prüfablauf nicht vorschreiben – sie unterschreiben das Protokoll ja auch nicht.

> ! Wer ohne ausreichende Qualifikation prüft und unterschreibt, haftet persönlich. Der Betrieb, der ihn dazu einteilt, haftet zusätzlich wegen eines Organisationsfehlers. Dieser Artikel ist keine Rechtsberatung.`},

{id:"nr-r-gefaehrdung",kapitel:"arbeitsschutz",titel:"Gefährdungsbeurteilung & Risikobewertung",norm:"ArbSchG § 5, BetrSichV § 3",stellen:[["Arbeitsschutzgesetz (ArbSchG)","§ 4 (Grundsätze), § 5 (Beurteilung)"],["BetrSichV","§ 3 (Gefährdungsbeurteilung, Prüffristen)"]],inhalt:`Bevor gearbeitet wird, müssen die Gefährdungen **beurteilt** und Maßnahmen festgelegt sein. Das gilt für die Benutzung von Maschinen und Geräten und auch für die **Prüftätigkeit selbst**.

## Ablauf
1. Tätigkeit beschreiben (zum Beispiel „Prüfung elektrisch angetriebener Maschinen“)
2. **Gefährdungen** sammeln: elektrisch, mechanisch (Bewegung, Quetschen), Absturz, Lärm, gespeicherte Energie (Druck, Federn, Kondensatoren)
3. **Risiko bewerten**: Wie wahrscheinlich? Wie schlimm?
4. **Maßnahmen** festlegen – Reihenfolge nach STOP
5. Umsetzen, **Wirksamkeit prüfen**, dokumentieren

## STOP-Reihenfolge
- **S**ubstitution: Gefahr beseitigen (zum Beispiel spannungsfrei statt unter Spannung arbeiten)
- **T**echnisch: Abdeckungen, RCD, Schutzeinrichtungen
- **O**rganisatorisch: Unterweisung, Freigaben, Absprachen
- **P**ersönlich: PSA

## Risikomatrix (Beispiel aus dem Lehrgang)
Wahrscheinlichkeit und Folgen werden zu einem Risikowert verknüpft:

| Wahrscheinlichkeit | Bagatelle | Verletzung | leichter Dauerschaden | schwerer Dauerschaden |
| --- | --- | --- | --- | --- |
| nicht vorstellbar | 0 | 0 | 1 | 1 |
| äußerst gering | 0 | 1 | 3 | 4 |
| vorstellbar | 1 | 2 | 5 | 7 |
| sehr hoch | 1 | 3 | 7 | 10 |

| Risikowert | Bedeutung |
| --- | --- |
| 0 | Restrisiko akzeptabel |
| 1 | Maßnahmen mittelfristig |
| 2 | Maßnahmen kurzfristig |
| 3 bis 5 | Sofortmaßnahmen |
| 6 bis 10 | Gefahr im Verzug – nicht weiterarbeiten |

## Prüffristen
Auch die Prüffristen werden in der Gefährdungsbeurteilung festgelegt – siehe „Prüffristen nach DGUV V3“.

> Bei Lebensgefahr sofort handeln. Im Zweifel immer die höhere Risikostufe wählen.`},

{id:"nr-r-aus",kapitel:"arbeitsschutz",titel:"Arbeiten unter Spannung (AuS)",norm:"DGUV Vorschrift 3 § 8, DGUV Regel 103-011",stellen:[["DGUV Vorschrift 3","§ 6, § 8"],["DGUV Regel 103-011","Arbeiten unter Spannung"],["DIN VDE 0105-100","Abschnitt 6.3"]],inhalt:`**Grundsatz:** An unter Spannung stehenden Teilen wird **nicht** gearbeitet. Zuerst kommen die fünf Sicherheitsregeln.

## Wann es ausnahmsweise erlaubt ist
Nur wenn der spannungsfreie Zustand aus **zwingenden Gründen** nicht hergestellt werden kann – zum Beispiel weil sonst die Versorgung eines Krankenhauses ausfällt. Dann gilt:
- **Spezialausbildung** für Arbeiten unter Spannung und regelmäßige Auffrischung
- schriftliche **Arbeitsanweisung** für das jeweilige Verfahren
- isolierte Werkzeuge (1000-V-Werkzeug), isolierende Schutzvorrichtungen
- **PSA gegen Störlichtbogen**: Gesichtsschutz, Schutzkleidung, isolierende Handschuhe
- ein Verantwortlicher, klare Absprache mit dem Anlagenverantwortlichen

## Was oft unterschätzt wird
- **Klemmen unter Spannung nachziehen** ist Arbeiten unter Spannung.
- Abdeckungen in Verteilern unter Spannung abnehmen, um „nur schnell“ etwas anzuschließen – ebenfalls.

## Messen und Fehlersuche
Spannung messen, Schleifenimpedanz messen und Fehler suchen geht nur unter Spannung. Das ist zulässig, wenn **geeignete Messgeräte** benutzt werden, die Elektrofachkraft die Gefahr beurteilt hat und gegen Berühren benachbarter Teile geschützt wird.

> ! Ein Störlichtbogen erreicht mehrere tausend Grad. Die meisten schweren Unfälle passieren nicht durch Körperstrom, sondern durch Verbrennungen.`},

/* ---------- Kapitel Besondere Einsatzorte ---------- */
{id:"nr-e-baustelle",kapitel:"einsatzorte",titel:"Baustelle: Strom und Geräte",norm:"DGUV Information 203-006 (Ausgabe 05/2022)",stellen:[["DGUV Information 203-006","Abschnitte 5, 6 und 7"],["DIN VDE 0100-704","Baustellen"],["DIN EN 61439-4","Baustromverteiler"]],inhalt:`Auf Bau- und Montagestellen ist die Belastung für Leitungen und Geräte hoch. Deshalb gelten strengere Regeln.

## Schutz vor dem Anschlusspunkt
| Stromkreis | Schutzeinrichtung |
| --- | --- |
| Steckdosen bis 32 A | RCD 30 mA |
| fest angeschlossene Handgeräte bis 32 A | RCD 30 mA |
| Steckdosen über 32 A | RCD höchstens 500 mA |
| Drehstrom-Steckdosen bis 63 A | RCD **Typ B** oder B+ (allstromsensitiv) |
| Drehstrom über 63 A mit Umrichter-Verbrauchern | RCD Typ B oder B+ |

> ! Eine RCD Typ B darf nicht hinter einer RCD Typ A oder Typ F sitzen – die vorgeschaltete würde durch Gleichfehlerströme blind.

## Steckdosen in einer bestehenden Installation
Ist die Gebäudeinstallation nicht sicher (zum Beispiel ohne RCD), nur über einen **PRCD-S** oder einen **Schutzverteiler** (PRCD-S mit Steckdosen) arbeiten: Schutzart IP44, Zuleitung H07RN-F, höchstens 2 m bis zum PRCD-S.

## Leitungen und Geräte
- Leitungen: **H07RN-F** oder gleichwertig
- Geräteanschlussleitungen bis 4 m dürfen auch H05RN-F oder H05BQ-F sein (wenn die Gerätenorm nichts anderes verlangt)
- Leuchten, Verteiler und Steckdosen mindestens **IP44**
- **Leitungsroller**: Schutzklasse II, Griff und Trommel aus Isolierstoff, Steckdosen für erschwerte Bedingungen, IP44, geeignet von −25 °C bis +40 °C, aufrecht betreiben, nicht mehrere hintereinander

## Einsatzkategorien (DGUV I 203-005)
- **K1**: Industrie, Werkstätten, Hotels, Küchen, Innenräume
- **K2**: Baustellen, Stahlbau, Gießereien, Großmontage, chemische Industrie, Arbeiten bei erhöhter elektrischer Gefährdung

## Prüfungen (Empfehlung der DGUV I 203-006)
| Was | Frist |
| --- | --- |
| Stationäre Anlagen, ortsfeste Betriebsmittel | jährlich |
| RCD in nichtstationären Anlagen – Wirksamkeit | monatlich |
| RCD-Prüftaste | arbeitstäglich vor Arbeitsbeginn |
| Ortsveränderliche Geräte | 3 Monate (bei hoher Belastung, z. B. Metallschleifen, kürzer) |
| PRCD-S, mobile Verteiler mit RCD | 3 Monate, Prüftaste arbeitstäglich |
| Sichtprüfung durch den Benutzer | vor jeder Benutzung |

Geprüfte Geräte am besten mit Prüfplakette oder Banderole kennzeichnen.`},

{id:"nr-e-stromerzeuger",kapitel:"einsatzorte",titel:"Stromerzeuger",norm:"DGUV Information 203-032 (Ausgabe 07/2025)",stellen:[["DGUV Information 203-032","Abschnitte 4 und 5"],["DIN VDE 0100-551","Niederspannungs-Stromerzeugungsanlagen"]],inhalt:`Bei Stromerzeugern hängt alles davon ab, **wie der Generator gebaut ist**. Daraus ergeben sich die Schutzmaßnahmen – und ob ein Laie ihn in Betrieb nehmen darf.

## Ohne Erdungsanschluss (Anschluss nur für Potentialausgleich)
Der Sternpunkt ist **nicht** mit dem Schutzleiter verbunden. Der Erzeuger darf auch von Laien in Betrieb genommen werden, kein Erdspieß nötig.
- **Ein** Verbraucher: Schutz durch Schutztrennung
- **Mehrere** Verbraucher: Körper über den Potentialausgleich verbunden; für den zweiten und jeden weiteren Verbraucher ein Trenntrafo oder eine 30-mA-RCD – je nach Bauart des Erzeugers
- Erzeuger mit eingebauten 30-mA-RCDs: ein Verbraucher je Steckdose

## Mit Erdungsanschluss (Sternpunkt mit PE verbunden)
Der Erzeuger arbeitet wie ein eigenes Netz mit geerdetem Sternpunkt.
- Inbetriebnahme **nur durch eine Elektrofachkraft**
- Die EFK legt die Schutzmaßnahme fest und prüft sie vor dem Betrieb

## Allgemein
- Drehstrom-Steckdosen: RCD **Typ B** oder B+. RCDs Typ A oder F nur in 230-V-Wechselstromkreisen.
- Leitungen möglichst **kurz** halten – die meisten Isolationsfehler entstehen an beschädigten Leitungen, und lange dünne Leitungen verhindern das Abschalten.
- Werden vor Steckdosen über 32 A RCDs mit mehr als 30 mA eingesetzt (zum Beispiel für Krane), Leitungen **geschützt verlegen**.

> Die DGUV I 203-032 zeigt Praxisbeispiele für viele Anschlussvarianten. Bei einem unbekannten Erzeuger erst das Typenschild und die Anleitung lesen: Gibt es eine Erdungsklemme? Sind RCDs eingebaut?`},

{id:"nr-e-eng",kapitel:"einsatzorte",titel:"Enge und leitfähige Räume",norm:"DGUV Information 203-004, DIN VDE 0100-706",stellen:[["DGUV Information 203-004","Abschnitt 3.2"],["DIN VDE 0100-706","Leitfähige Bereiche mit begrenzter Bewegungsfreiheit"]],inhalt:`In Kesseln, Behältern, Rohren, Schächten oder Stahlkonstruktionen steht der Mensch großflächig auf oder an leitfähigem Material. Ein Fehler wird hier schnell lebensgefährlich – deshalb gelten **erhöhte Anforderungen**.

## Zwei Arten von Bereichen
- **Leitfähiger Bereich mit begrenzter Bewegungsfreiheit**: Wände im Wesentlichen aus Metall oder leitfähig, der Körper berührt sie großflächig, und man kann sich kaum davon lösen. Beispiele: Kesselinneres, Rohrleitung, enger Tank.
- **Sonstiger leitfähiger Bereich**: teilweise leitfähig, großflächiges Berühren nicht zwingend. Beispiele: Stahlbau, Arbeiten auf Metallgerüsten.

## Begrenzte Bewegungsfreiheit – ortsveränderliche Geräte
Nur eine dieser Schutzmaßnahmen:
- **SELV** (Schutzkleinspannung) mit Geräten der Schutzklasse III, mindestens fingersicher (IP2X)
- **Schutztrennung** mit **nur einem** Verbraucher je Trenntransformator-Wicklung

Außerdem:
- **Handleuchten nur mit SELV**
- Trenn- und Sicherheitstransformatoren **außerhalb** des Bereichs aufstellen und in Schutzklasse II
- Geräte möglichst in Schutzklasse II
- Akku-Geräte sind davon nicht betroffen

## Sonstige leitfähige Bereiche – ortsveränderliche Geräte
SELV, Schutztrennung oder automatische Abschaltung über eine **fest installierte RCD 30 mA**. Steckdosen bis 32 A immer über RCD 30 mA.

> ! Eine RCD allein reicht im engen Kessel nicht. Sie begrenzt nur die Dauer – bis zur Abschaltung fließt trotzdem Strom durch den Körper. Deshalb dort SELV oder Schutztrennung.`},

/* ---------- Kapitel Normen-Übersicht ---------- */
{id:"nr-n-61439",kapitel:"normen",titel:"Verteilerbau nach DIN EN 61439",norm:"DIN EN 61439-1 bis -6 (VDE 0660-600)",stellen:[["DIN EN 61439-1","Abschnitt 10 (Bauartnachweis), Abschnitt 11 (Stücknachweis)"],["DIN EN 61439-2","Energie-Schaltgerätekombinationen"],["DIN EN 61439-3","Installationsverteiler für Laien (DBO)"]],inhalt:`Jeder Verteiler, den wir aufbauen und verdrahten, ist eine **Schaltgerätekombination** nach DIN EN 61439. Wer ihn fertig ausliefert, ist dafür der Hersteller.

## Die Teile der Norm
| Teil | Wofür |
| --- | --- |
| 61439-1 | Allgemeine Regeln |
| 61439-2 | Energie-Schaltgerätekombinationen (Hauptverteiler, Industrie) |
| 61439-3 | Installationsverteiler, die Laien bedienen (Wohnung, Büro) |
| 61439-4 | Baustromverteiler |
| 61439-5 | Kabelverteilerschränke im Netz |
| 61439-6 | Schienenverteiler |

## Zwei Nachweise
- **Bauartnachweis** – macht der Hersteller des Systems, zum Beispiel Hager für volta. Er weist nach, dass das System bei richtiger Montage passt: Erwärmung, Kurzschlussfestigkeit, Isolation und vieles mehr.
- **Stücknachweis** – machen **wir** für jeden einzelnen Verteiler, den wir bauen.

## Stücknachweis – was dazugehört
1. Schutzart des Gehäuses
2. Luft- und Kriechstrecken
3. Schutz gegen elektrischen Schlag und **Durchgängigkeit der Schutzleiter**
4. Einbau der Geräte nach Herstellerangaben
5. Innere Stromkreise und Verbindungen (Drehmomente!)
6. Anschlüsse für die zu- und abgehenden Leiter
7. Mechanische Funktion (Türen, Verriegelungen)
8. Isolationseigenschaften
9. Verdrahtung, Betriebsverhalten, Funktion

> Bei kleinen Verteilern bis 250 A Einspeisung darf statt der Spannungsprüfung eine Isolationsmessung mit 500 V DC gemacht werden. Sollwert mindestens **1000 Ω je Volt** Nennspannung gegen Erde – bei 230 V also 230 kΩ.

## Erwärmung
Geräte im Verteiler beeinflussen sich gegenseitig – nicht alle dürfen gleichzeitig mit vollem Bemessungsstrom laufen. Die Erwärmung wird über die **Verlustleistung** nachgewiesen. Die Planungssoftware (zum Beispiel hagercad) rechnet das mit. Wenn der Hersteller nichts anderes angibt, gilt ein **Bemessungsbelastungsfaktor** abhängig von der Zahl der Hauptstromkreise.

## Typenschild
Jeder Verteiler bekommt ein Schild mit **Hersteller** (also uns), Typ oder Kennnummer, **Herstelldatum** und der Norm, zum Beispiel „DIN EN 61439-3“.

> Den Stücknachweis dokumentieren und beim Verteiler bzw. in der Kundenakte ablegen – er ist Teil der Anlagendokumentation.`},

{id:"nr-n-mvo",kapitel:"normen",titel:"Neue Maschinenverordnung (EU) 2023/1230",norm:"Verordnung (EU) 2023/1230",stellen:[["Verordnung (EU) 2023/1230","gilt ab 20.01.2027"],["Maschinenrichtlinie 2006/42/EG","gilt bis 19.01.2027"]],inhalt:`Ab dem **20. Januar 2027** ersetzt die EU-Maschinenverordnung die bisherige Maschinenrichtlinie 2006/42/EG. Als **Verordnung** gilt sie direkt in allen EU-Ländern – ohne Umweg über ein deutsches Gesetz.

## Was sich ändert (Auswahl)
- **Betriebsanleitung digital** erlaubt – auf Wunsch des Käufers muss es sie aber weiterhin auf Papier geben.
- **Wesentliche Veränderung** ist jetzt genauer beschrieben: Wer eine Maschine so umbaut, dass neue Gefahren entstehen, gilt als Hersteller und muss neu bewerten, dokumentieren und kennzeichnen.
- Neue Themen: **Cybersicherheit** (Manipulation der Steuerung), Software-Updates, Maschinen mit **KI** und selbstständigem Verhalten, Zusammenarbeit von Mensch und Roboter.
- Für bestimmte Maschinen mit hohem Risiko ist eine **Prüfstelle** Pflicht.

## Was das für uns heißt
Bei Umbauten an Maschinen – zum Beispiel Steuerung modernisieren, Antrieb auf Umrichter umrüsten, Schutzeinrichtungen ändern – vorher klären: **Ist das eine wesentliche Veränderung?** Wenn ja, sind wir für die Maschine verantwortlich wie ein Hersteller. Das klärt der Meister mit dem Kunden.

> Für Maschinen, die vor dem 20.01.2027 in Verkehr gebracht wurden, ändert sich nichts. Die elektrische Prüfung nach DIN EN 60204-1 bleibt gleich.`},

/* ---------- Kapitel Grenzwerte & Tabellen ---------- */
{id:"nr-gw-maschine",kapitel:"grenzwerte",titel:"Maschinen: Grenz- und Richtwerte",norm:"DIN EN 60204-1 (VDE 0113-1):2026-06",stellen:[["DIN EN 60204-1 (VDE 0113-1):2026-06","Abschnitt 18, Anhang A"],["DIN VDE 0100-540","Abschnitt 543.7"]],inhalt:`| Prüfung | Wert |
| --- | --- |
| Schutzleiter (Prüfung 1) | Messstrom 0,2 bis ca. 10 A, Quelle 24 V; kein fester Grenzwert – Erwartungswert aus Länge und Querschnitt |
| Schleifenimpedanz (Prüfung 2) | Z_s ≤ ⅔ × U_0 / I_a |
| Abschaltzeit fest angeschlossen | 5 s |
| Abschaltzeit Steckdose / Handgerät bei 230 V | 0,4 s |
| Abschaltzeit bei 400 V | 0,2 s |
| Isolationswiderstand | 500 V DC, mindestens 1 MΩ |
| Spannungsprüfung | 2 × Bemessungsspannung, mindestens 1000 V, ca. 1 s |
| Restspannung | ≤ 60 V nach 5 s; an Steckern nach 1 s |
| Ableitstrom über 10 mA | Schutzleiter ≥ 10 mm² Cu oder zweiter PE |
| Steckdosen an der Maschine bis 32 A | RCD 30 mA |

## Beispiele für Z_s
| Schutzeinrichtung | I_a | Z_s max. (mit ⅔) |
| --- | --- | --- |
| B16 | 80 A | 1,92 Ω |
| B20 | 100 A | 1,53 Ω |
| C16 | 160 A | 0,96 Ω |
| C20 | 200 A | 0,77 Ω |
| C32 | 320 A | 0,48 Ω |

Rechenweg C16: 230 V / 160 A = 1,4375 Ω → ⅔ × 1,4375 Ω = 0,9583 Ω → **0,96 Ω**.

> Diese Werte gelten für Leitungsschutzschalter mit I_a = 5 × I_n (Typ B) bzw. 10 × I_n (Typ C). Bei Sicherungen und Leistungsschaltern I_a aus der Kennlinie ablesen.`},

{id:"nr-gw-kupfer",kapitel:"grenzwerte",titel:"Kupfer: Leiterwiderstand je Meter",norm:"DIN VDE 0100-600, Tabelle NA.4",stellen:[["DIN VDE 0100-600","Tabelle NA.4"]],inhalt:`Zum Ausrechnen des erwarteten Schutzleiter- oder Leitungswiderstands. Werte für Kupfer bei **30 °C**.

| Querschnitt | Widerstand je Meter |
| --- | --- |
| 1,5 mm² | 12,58 mΩ |
| 2,5 mm² | 7,57 mΩ |
| 4 mm² | 4,74 mΩ |
| 6 mm² | 3,15 mΩ |
| 10 mm² | 1,88 mΩ |
| 16 mm² | 1,19 mΩ |
| 25 mm² | 0,75 mΩ |
| 35 mm² | 0,55 mΩ |
| 50 mm² | 0,40 mΩ |

## Rechnen
R = Länge × Widerstand je Meter

Beispiel: 35 m PE mit 2,5 mm² → 35 m × 7,57 mΩ/m = 264,95 mΩ ≈ **0,26 Ω**.

## Temperatur
Kupfer wird mit jedem Grad um etwa **0,4 %** hochohmiger (genau 0,393 %/K).
R bei Temperatur T = R bei 30 °C × (1 + 0,00393 × (T − 30 °C))

Beispiel: Leiter bei 70 °C → 1 + 0,00393 × 40 = 1,1572 → rund **16 % mehr** als der Tabellenwert.

## Geräte-Anschlussleitungen (DIN EN 50699)
Schutzleiterwiderstand bis 5 m Leitungslänge höchstens **0,3 Ω**, für jede weiteren 7,5 m plus 0,1 Ω, insgesamt höchstens **1 Ω**. Gemessene Praxiswerte bis 5 m liegen meist um 0,1 Ω.`}

];
