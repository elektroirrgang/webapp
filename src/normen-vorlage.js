/* ===== Normen & Regeln: Nachschlagewerk (08.12.2026) =====
   EIGENE Erklärungen nach gängiger Praxis (DIN/VDE, DGUV) – KEINE Normtexte im Wortlaut (Urheberrecht).
   Jede Angabe mit Verweis auf die Norm; maßgeblich ist immer die Original-Norm.
   Gleiches Textformat wie das Betriebshandbuch: Absätze, "## Zwischenüberschrift", "- Aufzählung",
   "1. nummeriert", "**fett**", "> Hinweis", "> ! Warnung", und Tabellen als | Spalte | Spalte |.
   Ein gespeicherter Artikel (Datenart "normen", gleiche id) ersetzt den Entwurf hier.
   WERTE SIND MAX' PRÜFUNG VORBEHALTEN – erste Fassung nach Standardpraxis. */
const NR_KAPITEL=[["arbeitsschutz","Arbeitsschutz"],["messen","Messen & Prüfen"],["normen","Normen-Übersicht"],["grenzwerte","Grenzwerte & Tabellen"]];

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
| DIN VDE 0701-0702 | Prüfung ortsveränderlicher Geräte |
| DGUV Vorschrift 3 | Pflicht zur regelmäßigen Prüfung |

> Jede Zeile ist unten als eigener Artikel kurz erklärt.`},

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

> ! Keine pauschale Regel – im Zweifel nach DIN VDE 0298-4 auslegen (Verlegeart, Häufung, Umgebungstemperatur, Spannungsfall). Grundlage: DIN VDE 0298-4.`}

];
