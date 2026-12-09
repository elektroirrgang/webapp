/* ===== Normen & Vorschriften: Nachschlagewerk (08.12.2026) =====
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
{id:"nr-ablauf",kapitel:"messen",titel:"Prüfablauf: Besichtigen – Erproben – Messen",norm:"DIN VDE 0100-600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4 (Erstprüfung)"},{t:"DIN VDE 0105-100/A1",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 5.3.3.101 (Wiederholungsprüfung)"},{t:"DGUV Information 203-072",art:"DGUV Information",stand:"April 2021"}],inhalt:`[[pruefdrei]]

**Kurz gesagt:** Jede Anlagenprüfung hat vier Schritte in fester Reihenfolge: anschauen, ausprobieren, messen, aufschreiben.

## Warum?
Die meisten Fehler sieht man, bevor ein Messgerät dran ist: fehlende Abdeckung, verschmorte Klemme, falscher LS. Wer gleich misst, übersieht sie oder schaltet sogar auf einen Fehler. Und ohne Protokoll kann später niemand nachweisen, dass geprüft wurde.

## So gehst du vor
1. **Besichtigen** – Anlage noch aus: richtige Betriebsmittel, Schutzart, Verlegung, Kennzeichnung, Schutzleiter, keine sichtbaren Schäden. Checkliste unter „Anlagen besichtigen“.
2. **Erproben** – Funktion: RCD-Prüftaste, Schalter, Verriegelungen, Drehrichtung.
3. **Messen** – in der richtigen Reihenfolge, erst spannungsfrei, dann unter Spannung (siehe „Reihenfolge der Messungen“).
4. **Protokoll** – jeder Wert mit Grenzwert, Mängel, Urteil, Unterschrift.

## Erst- oder Wiederholungsprüfung?
- **Erstprüfung**: neue oder geänderte Anlage, nach DIN VDE 0100-600.
- **Wiederholungsprüfung**: bestehende Anlage in festen Abständen, nach DIN VDE 0105-100. Gleicher Ablauf, Vergleich mit dem letzten Protokoll.

## Typische Fehler
- **Besichtigen übersprungen**, weil „das Messgerät ja alles findet“. Ein vertauschter PE und N fällt beim Messen nicht immer auf.
- **Erproben vergessen**: Der RCD misst gut, aber die Prüftaste klemmt.
- Protokoll **später aus dem Kopf** geschrieben – Werte gehören sofort rein.`},

{id:"nr-reihenfolge",kapitel:"messen",titel:"Reihenfolge der Messungen",norm:"DIN VDE 0100-600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4.3"}],inhalt:`[[messreihe]]

**Kurz gesagt:** Erst die beiden Messungen ohne Spannung (Schutzleiter, Isolation), dann einschalten und Schleife, RCD, Drehfeld und Spannung messen.

## Warum?
Die Reihenfolge schützt dich und die Anlage. Ein unterbrochener Schutzleiter oder ein Kurzschluss gegen PE wird gefunden, **bevor** Spannung draufkommt. Bei der Schleifen- und RCD-Messung fließt Strom über den PE – das ist nur sicher, wenn der PE vorher als durchgängig gemessen wurde.

## So gehst du vor
**Spannungsfrei:**
1. **Schutzleiter** durchgängig (Niederohm, mindestens 0,2 A)
2. **Isolationswiderstand** (500 V DC gegen PE)

**Unter Spannung:**
3. **Schleifenimpedanz Z_s** – schaltet der LS rechtzeitig ab?
4. **RCD** – Auslösestrom und Auslösezeit
5. **Drehfeld und Spannung** – rechtsdrehend, Werte plausibel

## Typische Fehler
- **Schleife vor Schutzleiter** gemessen: Ist der PE unterbrochen, liegt das Gehäuse während der Messung kurz an Spannung.
- **Isolation nach dem Einschalten** – dann sind oft schon Verbraucher dran, und der Wert sagt nichts mehr.
- Messungen nicht **an jedem Stromkreis**, sondern nur an einem „stellvertretend“.`},

{id:"nr-niederohm",kapitel:"messen",titel:"Durchgängigkeit des Schutzleiters (Niederohm)",norm:"DIN VDE 0100-600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4.3.2"},{t:"DIN EN 61557-4 (VDE 0413-4)",art:"Norm, Anforderungen an Messgeräte"}],inhalt:`[[niederohm]]

**Kurz gesagt:** Spannungsfrei mit mindestens 0,2 A von der Haupterdungsschiene zum Schutzkontakt jeder Steckdose und zu jedem Gehäuse messen.

## Warum?
Der Schutzleiter ist der Rückweg für den Fehlerstrom. Ist er unterbrochen oder hat er eine schlechte Klemmstelle, fließt im Fehlerfall zu wenig Strom – der LS schaltet nicht ab, und das Gehäuse bleibt unter Spannung. Mit einem Durchgangspiepser findet man das nicht: Der misst mit Mikroampere und piept auch bei einer halb abgerissenen Ader.

## So gehst du vor
1. Stromkreis freischalten und sichern.
2. Messgerät auf Niederohm (R_LO), **Messleitung nullen** – vor allem die lange Leitung.
3. Eine Messspitze an die **Haupterdungsschiene** (bzw. die PE-Schiene im Verteiler).
4. Mit der anderen nacheinander die **Schutzkontakte** aller Steckdosen und alle Gehäuse der Betriebsmittel anfahren.
5. Werte notieren und mit dem erwarteten Wert vergleichen.

## Werte
- Prüfstrom mindestens **0,2 A**, Leerlaufspannung 4 bis 24 V.
- Die Norm nennt **keinen festen Grenzwert**. Der Wert muss zu Länge und Querschnitt passen:

R = Länge × Widerstand je Meter

Beispiel: 20 m Schutzleiter 1,5 mm² → 20 m × 12,58 mΩ/m = 251,6 mΩ, also rund **0,25 Ω** plus Klemmstellen. Werte je Querschnitt unter „Kupfer: Leiterwiderstand je Meter“.

## Typische Fehler
- **Nicht genullt**: Eine 10-m-Messleitung bringt schnell 0,1 bis 0,2 Ω mit.
- **Parallelwege** über Rohre oder Metallgehäuse – der Wert sieht gut aus, obwohl der PE ab ist.
- Schutzkontakt **verbogen oder überstrichen**: Messspitze direkt auf die Klammer drücken, nicht nur in die Nähe.`},

{id:"nr-iso",kapitel:"messen",titel:"Isolationswiderstand",norm:"DIN VDE 0100-600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4.3.3, Tabelle 6.1"},{t:"DIN EN 61557-2 (VDE 0413-2)",art:"Norm, Anforderungen an Messgeräte"}],inhalt:`[[isoanlage]]

**Kurz gesagt:** Stromkreis aus, Verbraucher ab, L und N gebrückt mit 500 V DC gegen PE messen. In einer 230/400-V-Anlage gilt mindestens 1 MΩ.

## Warum?
Die Isolation trennt die Leiter voneinander und vom Schutzleiter. Ist sie beschädigt – durch einen Nagel in der Leitung, Feuchtigkeit oder Hitze –, fließt Strom dort, wo er nicht hingehört. Im harmlosen Fall löst irgendwann der RCD aus, im schlimmen Fall entsteht ein Brand.

## So gehst du vor
1. Stromkreis freischalten und sichern.
2. **Verbraucher trennen**: Geräte abstecken, Leuchtmittel raus, **Überspannungsschutz und Elektronik abklemmen** (Dimmer, Bewegungsmelder, KNX-Aktoren) – die 500 V können sie zerstören.
3. **L und N brücken** und gemeinsam gegen PE messen.
4. Bei Auffälligkeit einzeln messen: L–PE, N–PE, L–N.
5. Wert erst ablesen, wenn er sich nicht mehr ändert.

## Werte
| Stromkreis | Prüfspannung | Mindestwert |
| --- | --- | --- |
| SELV, PELV | 250 V DC | 0,5 MΩ |
| bis 500 V (230/400 V) | 500 V DC | 1,0 MΩ |
| über 500 V | 1000 V DC | 1,0 MΩ |

Eine intakte Neuanlage liegt meist bei weit über 100 MΩ. Ein Wert knapp über 1 MΩ ist formal bestanden, aber verdächtig.

## Typische Fehler
- **Elektronik nicht abgeklemmt** – der Wert ist zu klein, oder das Gerät ist danach kaputt.
- **N vergessen**: Nur L gegen PE gemessen, ein N-Schluss gegen PE bleibt unentdeckt und löst später den RCD aus.
- Mit **angeschlossenen Verbrauchern** gemessen und den kleinen Wert als Isolationsfehler gewertet.`},

{id:"nr-schleife",kapitel:"messen",titel:"Schleifenimpedanz Z_s und Abschaltbedingung",norm:"DIN VDE 0100-410 / -600",quellen:[{t:"DIN VDE 0100-410",art:"Norm",stand:"Oktober 2018",ab:"Abschnitt 411.4, Tabelle 41.1"},{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4.3.6, Anhang C"},{t:"DIN EN 61557-3 (VDE 0413-3)",art:"Norm, Anforderungen an Messgeräte"}],inhalt:`[[fehlerschleife]]

**Kurz gesagt:** Z_s ist der Widerstand des ganzen Wegs, den der Fehlerstrom nimmt. Ist er zu groß, fließt zu wenig Strom, und der LS schaltet nicht rechtzeitig ab.

## Warum?
Bei einem Körperschluss fließt der Strom vom Trafo über L zum Gerät, über das Gehäuse in den PE und zurück zum Trafo. Nach dem ohmschen Gesetz gilt: Je kleiner der Widerstand dieser Schleife, desto größer der Strom. Nur ein großer Strom lässt den LS **sofort** (magnetisch) auslösen. Ein kleiner Strom lässt ihn erst nach Sekunden oder Minuten fallen – so lange steht das Gehäuse unter Spannung.

## So gehst du vor
1. Unter Spannung, Messgerät auf Z_s (L–PE), Absicherung einstellen.
2. An der **entferntesten Stelle** des Stromkreises messen, meist der letzten Steckdose.
3. Wert mit dem zulässigen Z_s vergleichen. Viele Geräte zeigen das Urteil direkt an.

## Werte
Bedingung: Z_s × I_a ≤ U_0

- **U_0** = 230 V (gegen Erde)
- **I_a** = Strom, bei dem der LS sicher sofort auslöst: Typ B = 5 × I_N, Typ C = 10 × I_N
- Abschaltzeit in Endstromkreisen bis 32 A: **0,4 s**, in Verteilungsstromkreisen **5 s**

Beispiel B16: I_a = 5 × 16 A = 80 A → Z_s = 230 V / 80 A = 2,875 Ω.

Weil sich die Leitung im Fehlerfall erwärmt und hochohmiger wird, nimmt man in der Praxis **⅔** davon: 2,875 Ω × ⅔ = 1,9167 Ω, also **1,92 Ω**. Weitere Werte unter „Schleifenimpedanz: zulässige Z_s-Werte“.

## Typische Fehler
- **Am Verteiler** gemessen statt am Ende des Stromkreises – der Wert ist zu gut.
- **RCD löst bei der Messung aus**: Gerät auf das RCD-schonende Verfahren stellen (kleiner Prüfstrom).
- ⅔-Regel vergessen – 2,5 Ω an einem B16 sieht bestanden aus, ist es mit warmer Leitung aber nicht.`},

{id:"nr-rcd",kapitel:"messen",titel:"RCD-Prüfung (FI-Schutzschalter)",norm:"DIN VDE 0100-410 / -600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4.3.7"},{t:"DIN VDE 0100-410",art:"Norm",stand:"Oktober 2018",ab:"Abschnitt 411.3.3 (Zusatzschutz)"},{t:"DIN VDE 0100-530",art:"Norm",stand:"Juni 2018",ab:"RCD-Typen"},{t:"DIN EN 61557-6 (VDE 0413-6)",art:"Norm, Anforderungen an Messgeräte"}],inhalt:`[[rcd]]

**Kurz gesagt:** Der RCD vergleicht den Strom, der hinfließt, mit dem, der zurückkommt. Fehlen mehr als etwa 30 mA, schaltet er ab. Gemessen wird, ob er bei welchem Strom und wie schnell auslöst.

## Warum?
Ein LS reagiert erst bei großen Strömen. Ein Mensch stirbt aber schon bei rund 50 mA durchs Herz. Der RCD merkt diese kleinen Ströme, weil sie über PE oder den Menschen „am RCD vorbei“ fließen und in der Bilanz fehlen. Deshalb ist er bei Steckdosen bis 32 A und draußen Pflicht – als Zusatzschutz.

## So gehst du vor
1. **Prüftaste** drücken – mechanische Funktion.
2. Messgerät an eine Steckdose hinter dem RCD, Typ und I_ΔN einstellen.
3. **Auslösestrom** steigend messen (Rampe).
4. **Auslösezeit** bei I_ΔN messen, bei Bedarf auch bei 5 × I_ΔN.
5. **Berührungsspannung** U_B mit ablesen.

## Werte (RCD 30 mA, Typ A, nicht selektiv)
| Messung | Grenzwert |
| --- | --- |
| Auslösestrom | zwischen 15 und 30 mA (0,5 bis 1 × I_ΔN) |
| Auslösezeit bei I_ΔN | höchstens 300 ms |
| Auslösezeit bei 5 × I_ΔN | höchstens 40 ms |
| Berührungsspannung U_B | höchstens 50 V |

Selektive RCD (Typ S) lösen absichtlich langsamer aus: 130 bis 500 ms bei I_ΔN. Weitere Werte unter „RCD: Auslösezeiten & -ströme“.

## Typen
- **Typ A** – Standard, auch pulsierende Gleichfehlerströme.
- **Typ F** – zusätzlich für Geräte mit einphasigem Umrichter (Waschmaschine, Wärmepumpe).
- **Typ B** – auch glatte Gleichfehlerströme: Ladeeinrichtungen, PV, dreiphasige Umrichter.
- **Typ AC** – in Deutschland nicht mehr zulässig.

## Typische Fehler
- **Nur die Prüftaste** gedrückt – die sagt nichts über Auslösezeit und -strom.
- Falscher **Typ eingestellt** – Typ B mit Typ-A-Verfahren gemessen.
- Vorgelagerter **selektiver RCD** löst mit aus, und der ganze Betrieb steht. Vorher fragen, was dranhängt.`},

{id:"nr-drehfeld",kapitel:"messen",titel:"Drehfeld, Spannung & Polarität",norm:"DIN VDE 0100-600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitte 6.4.3.9 und 6.4.3.10"},{t:"DIN EN 61557-7 (VDE 0413-7)",art:"Norm, Anforderungen an Messgeräte"}],inhalt:`[[drehfeld]]

**Kurz gesagt:** An jeder Drehstromsteckdose muss ein Rechtsdrehfeld anliegen. Dazu die Spannungen messen und prüfen, dass LS und Schalter im Außenleiter sitzen.

## Warum?
Die Reihenfolge der Phasen bestimmt die Drehrichtung eines Motors. Ist das Drehfeld links, läuft die Kreissäge rückwärts, die Pumpe fördert nicht, und der Kompressor geht kaputt. Vertauschte L und N sind gefährlich: Dann schaltet der Lichtschalter den N, und die Lampenfassung bleibt bei ausgeschaltetem Licht unter Spannung.

## Warum 230 und 400 V?
Der Trafo hat drei Wicklungen, die zeitlich versetzt arbeiten: Jede Spannung erreicht ihren Höchstwert **120° später** als die vorige – bei 50 Hz sind das 20 ms ÷ 3 = 6,67 ms. Das ist das Drehfeld.

- **Strangspannung** U_Str: zwischen einem Außenleiter und dem Sternpunkt (N) – **230 V**.
- **Außenleiterspannung** U: zwischen zwei Außenleitern. Weil die beiden um 120° versetzt sind, addieren sie sich nicht einfach zu 460 V. Es gilt:

U = 2 × U_Str × sin 60° = √3 × U_Str

√3 × 230 V = 398,37 V, gerundet **400 V**. Umgekehrt: 400 V / √3 = 230,94 V.

Nur wenn zwei Spannungen genau **180°** gegeneinander stünden, kämen die vollen 460 V heraus – das gibt es im Drehstromnetz nicht.

## So gehst du vor
1. Drehfeldmessgerät an die CEE-Steckdose oder an L1, L2, L3.
2. Anzeige muss **rechts** zeigen. Wenn nicht: zwei Außenleiter tauschen – am Abgang, nicht in der Steckdose.
3. Spannungen messen: L–N, L–L, L–PE, N–PE.
4. Bei Schaltern und Fassungen prüfen: Ausgeschaltet darf keine Spannung mehr gegen PE anliegen.

## Werte
| Messung | Erwartet |
| --- | --- |
| L gegen N | 230 V |
| L gegen L | 400 V |
| L gegen PE | 230 V |
| N gegen PE | fast 0 V |

400 V / √3 = 230,94 V – deshalb gehören 230 und 400 V zusammen. Steht zwischen N und PE mehr als ein paar Volt, ist der N hochohmig oder überlastet.

## Typische Fehler
- Drehfeld in der Verteilung korrigiert, aber die **Steckdose selbst** falsch angeklemmt.
- N–PE nicht gemessen – ein **loser N** fällt so erst auf, wenn Geräte kaputtgehen.
- Bei Motoren das Drehfeld getauscht, statt zu prüfen, ob der **Motor** falsch angeschlossen ist.`},

{id:"nr-netzform",kapitel:"messen",titel:"Netzformen: TN, TT, IT",norm:"DIN VDE 0100-410",quellen:[{t:"DIN VDE 0100-410",art:"Norm",stand:"Oktober 2018",ab:"Abschnitte 411.4 bis 411.6"},{t:"DIN VDE 0100-100",art:"Norm",ab:"Arten der Erdverbindungen"}],inhalt:`[[netzformen]]

**Kurz gesagt:** Die Netzform sagt, wie der Fehlerstrom zurück zum Trafo kommt – über den Schutzleiter (TN) oder über die Erde (TT). Davon hängt ab, welcher Schutz abschaltet.

## Warum?
Im TN-Netz läuft der Fehlerstrom über Kupfer zurück: kleiner Widerstand, großer Strom, der LS fällt sofort. Im TT-Netz muss er durchs Erdreich zum Trafo: Der Widerstand ist viel größer, es fließen nur ein paar Ampere – zu wenig für den LS. Deshalb ist im TT-Netz der **RCD** der eigentliche Schutz.

## Die Netzformen
| Netz | Schutzleiter | Schutz vor allem über |
| --- | --- | --- |
| TN-C | PEN gemeinsam | Überstrom |
| TN-S | N und PE getrennt | Überstrom und RCD |
| TN-C-S | erst PEN, dann getrennt | Überstrom und RCD |
| TT | eigener Erder beim Kunden | RCD |
| IT | nicht oder hochohmig geerdet | Isolationsüberwachung |

Bei uns üblich: **TN-C-S** – der Netzbetreiber liefert PEN, im Hausanschluss wird in N und PE aufgeteilt.

## So gehst du vor
1. Vor der Prüfung die Netzform klären: Hausanschluss, Zählerschrank, Unterlagen des Netzbetreibers.
2. Im TT-Netz den **Erdungswiderstand** messen und prüfen, dass jeder Stromkreis hinter einem RCD liegt.

## Werte
TT-Netz: R_A × I_ΔN ≤ 50 V. Bei RCD 30 mA: 50 V / 0,03 A = 1666,67 Ω – darunter muss der Erder liegen. In der Praxis liegt ein guter Erder weit darunter.

## Typische Fehler
- **PEN nach der Aufteilung wieder verbunden** – dann fließt Betriebsstrom über den PE, und RCD lösen aus.
- Im TT-Netz Z_s gemessen und den **LS als Schutz** gewertet – er schaltet dort meist nicht rechtzeitig ab.`},

{id:"nr-spannungsfall",kapitel:"messen",titel:"Spannungsfall",norm:"DIN VDE 0100-520",quellen:[{t:"DIN VDE 0100-520",art:"Norm",stand:"Juni 2013",ab:"Abschnitt 525, Anhang G"},{t:"DIN 18015-1",art:"Norm, Elektrische Anlagen in Wohngebäuden"}],inhalt:`[[spannungsfall]]

**Kurz gesagt:** Jede Leitung hat einen Widerstand. Je länger und dünner sie ist und je mehr Strom fließt, desto weniger Spannung kommt am Gerät an.

## Warum?
Fehlt Spannung, laufen Motoren schwer an, Leuchten flackern, Ladegeräte brechen ab, und die Leitung wird warm. Der Spannungsfall ist auch ein Hinweis auf zu kleine Querschnitte – die man oft erst bei der Inbetriebnahme bemerkt.

## So gehst du vor
1. Bei langen Leitungen **vorher rechnen**: Gartenhaus, Halle, Wallbox in der Garage.
2. Formel für Wechselstrom (Hin- und Rückleiter):

ΔU = 2 × l × I / (κ × A)

l = Länge in m, I = Strom in A, κ = 56 m/(Ω·mm²) für Kupfer, A = Querschnitt in mm².

3. Für Drehstrom statt 2 den Faktor √3 nehmen und auf 400 V beziehen.

## Werte
Beispiel: 25 m NYM 3 × 2,5 mm², 16 A
ΔU = 2 × 25 m × 16 A / (56 × 2,5 mm²) = 800 / 140 = 5,7143 V
5,7143 V / 230 V = 2,4845 % → am Gerät kommen 224,29 V an.

- Richtwert nach DIN VDE 0100-520: **3 %** für Beleuchtung, **5 %** für andere Verbraucher
- In Wohngebäuden empfiehlt DIN 18015-1 ab dem Zähler höchstens **3 %**

## Typische Fehler
- Nur die **Belastbarkeit** geprüft – 2,5 mm² hält 16 A aus, über 60 m kommt aber zu wenig an.
- Länge der **einfachen Strecke** genommen und den Faktor 2 vergessen.
- Bei Wallboxen mit Dauerstrom nicht gerechnet – die laufen stundenlang unter Volllast.`},

{id:"nr-messgeraet",kapitel:"messen",titel:"Messgerät richtig nutzen",norm:"DIN EN 61557",quellen:[{t:"DIN EN 61557 (VDE 0413), Teile 1 bis 16",art:"Norm, Anforderungen an Messgeräte"},{t:"DIN EN 61243-3 (VDE 0682-401)",art:"Norm, zweipolige Spannungsprüfer"},{t:"GS38 Electrical test equipment for use on low voltage electrical systems",art:"Leitfaden der britischen Arbeitsschutzbehörde HSE",stand:"4. Ausgabe 2015"}],inhalt:`[[messgeraet]]

**Kurz gesagt:** Ein Messwert ist nur so gut wie das Gerät: gültige Kalibrierung, heile Leitungen, kurze Messspitzen, Leitung genullt.

## Warum?
Ein Messgerät mit abgelaufener Kalibrierung kann falsch anzeigen – und das Protokoll ist dann nichts wert. Beschädigte Messleitungen sind gefährlich: An 400 V bei hohem Kurzschlussstrom kann eine abrutschende lange Messspitze einen Lichtbogen auslösen.

## So gehst du vor
1. **Kalibrierfrist** auf der Plakette prüfen. In der App unter „Messgeräte“ steht, was fällig ist.
2. Messleitungen ansehen: Isolierung heil, Stecker fest, keine Knicke.
3. Messspitzen mit **Fingerschutz**, möglichst kurze blanke Spitze.
4. Bei Niederohm und Schleife die **Messleitung nullen**.
5. **Spannungsprüfer** vor und nach dem Prüfen an einer bekannten Spannung testen.

## Werte
- Blanke Messspitze nach GS38: **höchstens 4 mm**, besser 2 mm.
- Messkategorie passend zum Einsatzort: im Verteiler und am Hausanschluss **CAT III oder CAT IV**.

## Geräte bei uns
- **Wiha MFT one** – Installationstester (Niederohm, Isolation, Schleife, RCD, Drehfeld)
- **Fluke FEV300** – Prüfadapter für Wallboxen
Die Werte landen über die App direkt im Protokoll.

## Typische Fehler
- Mit einem Gerät gemessen, dessen **Kalibrierung abgelaufen** ist – das Protokoll ist angreifbar.
- Spannungsprüfer nur **nach** der Messung getestet – wenn er vorher schon defekt war, zeigte er „spannungsfrei“ an.
- Die **lange Messleitung** nicht genullt.`},

{id:"nr-protokoll",kapitel:"messen",titel:"Das Prüfprotokoll",norm:"DIN VDE 0100-600",quellen:[{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.5 (Bericht)"},{t:"DGUV Information 203-071",art:"DGUV Information",stand:"Januar 2020"}],inhalt:`[[protokoll]]

**Kurz gesagt:** Ohne Protokoll keine Prüfung. Rein gehört: wer, wo, wann, womit, jeder Messwert mit Grenzwert, Mängel, Urteil und Unterschrift.

## Warum?
Das Protokoll ist der Nachweis. Passiert ein Unfall, fragt die Berufsgenossenschaft oder der Staatsanwalt zuerst danach. Fehlt es, gilt die Anlage als **nicht geprüft** – egal wie gut gemessen wurde. Außerdem braucht die nächste Prüfung die Werte zum Vergleich.

## So gehst du vor
1. **Kopf**: Kunde, Anlage, Ort, Datum, Art der Prüfung (Erst- oder Wiederholungsprüfung).
2. **Prüfer** und **Messgerät** mit Seriennummer und Kalibrierstand.
3. **Je Stromkreis** jeden Messwert mit Grenzwert.
4. **Mängel** mit Ort und Foto.
5. **Urteil**: bestanden oder nicht bestanden, nächste Frist.
6. **Unterschrift**.

## Bei Elektro Irrgang
- Die Apps erzeugen das Protokoll als PDF.
- Fertige Protokolle gehen an **info@elektro-irrgang.de** – der Chef prüft sie und gibt sie mit der Rechnung an den Kunden.

## Typische Fehler
- **Nur „i. O.“** statt Messwert – nicht nachprüfbar.
- **Messgerät fehlt** im Protokoll – dann kann niemand belegen, dass es kalibriert war.
- Mangel gefunden, aber **„bestanden“** angekreuzt, weil man ihn „gleich behebt“. Erst beheben, dann nachmessen, dann bestanden.`},

{id:"nr-geraete-sk",kapitel:"messen",titel:"Geräteprüfung nach Schutzklasse",norm:"DIN EN 50678 / 50699 (VDE 0701/0702)",quellen:[{t:"DIN EN 50678 (VDE 0701)",art:"Norm",stand:"Februar 2021",ab:"Prüfung nach Instandsetzung"},{t:"DIN EN 50699 (VDE 0702)",art:"Norm",stand:"Juni 2021",ab:"Wiederholungsprüfung"},{t:"DGUV Information 203-070",art:"DGUV Information",stand:"April 2026"}],inhalt:`[[schutzklassen]]

**Kurz gesagt:** Die Schutzklasse steht als Symbol auf dem Typenschild. Sie sagt, wie das Gerät gegen Stromschlag geschützt ist – und damit, was du misst.

## Warum?
Ein Gerät mit Schutzleiter (SK I) ist nur sicher, wenn der PE durchgeht. Ein schutzisoliertes Gerät (SK II) hat keinen PE, dort schützt nur die Isolierung – also misst man, ob über berührbares Metall Strom fließt. Wer die Schutzklasse falsch erkennt, misst das Falsche und übersieht den Fehler.

## So gehst du vor
1. **Typenschild** lesen und Symbol suchen.
2. Schutzklasse I: Schutzleiter, Isolation, Schutzleiterstrom.
3. Schutzklasse II: Isolation, Berührungsstrom an allen berührbaren Metallteilen.
4. Schutzklasse III: Isolation, sichere Trennung des Netzteils.

## Werte
**Schutzklasse I**
- Schutzleiterwiderstand: **≤ 0,3 Ω** bis 5 m Leitung, je weitere 7,5 m **+ 0,1 Ω**, höchstens **1 Ω**
- Isolation (500 V DC): **≥ 1 MΩ**, mit Heizelement **≥ 0,3 MΩ**
- Schutzleiterstrom: **≤ 3,5 mA**, Heizgeräte über 3,5 kW **1 mA je kW**, höchstens 10 mA

**Schutzklasse II**
- Isolation (500 V DC): **≥ 2 MΩ**
- Berührungsstrom: **≤ 0,5 mA**

**Schutzklasse III**
- Isolation (250 V DC): **≥ 0,25 MΩ**

Beispiel Schutzleiterwiderstand bei 12,5 m Leitung: 0,3 Ω + 0,1 Ω = **0,4 Ω**.

## Typische Fehler
- SK II mit **Metallgehäuse** für SK I gehalten – dann wird ein PE gesucht, den es nicht gibt.
- Bei SK II nur Isolation gemessen und die **Metallteile nicht abgetastet**.
- Isolationsmessung an **Elektronik**, die sich davon nicht erholt – dann Ersatz-Ableitstrom oder aktive Messung.`},

{id:"nr-geraete-begriffe",kapitel:"messen",titel:"Geräteprüfung: Messverfahren & Begriffe",norm:"DIN EN 50678 / 50699",quellen:[{t:"DIN EN 50699 (VDE 0702)",art:"Norm",stand:"Juni 2021",ab:"Messverfahren Schutzleiter- und Berührungsstrom"},{t:"DGUV Information 203-070",art:"DGUV Information",stand:"April 2026"}],inhalt:`[[ableitverfahren]]

**Kurz gesagt:** Ableitströme misst man auf drei Arten – direkt, über die Differenz oder mit einer Ersatzspannung. Welche du nimmst, hängt davon ab, ob das Gerät laufen darf und wie es steht.

## Warum?
Jedes Gerät leitet im Betrieb ein bisschen Strom über die Isolation ab. Wird es mehr, ist die Isolation schlecht. Bei SK I fließt dieser Strom über den PE (Schutzleiterstrom), bei SK II über den Menschen, der das Gerät anfasst (Berührungsstrom). Gemessen wird, ob er klein genug bleibt.

## Die drei Verfahren
- **Direkt** – das Messgerät sitzt im Schutzleiter. Das Gerät muss **isoliert stehen**, sonst fließt ein Teil über Rohre oder den Boden ab und wird nicht gemessen.
- **Differenzstrom** – das Messgerät vergleicht den Strom in L und N. Was fehlt, ist der Ableitstrom, egal welchen Weg er nimmt. Gerät läuft an Netzspannung.
- **Ersatz-Ableitstrom** – L und N gebrückt, kleine Prüfspannung gegen PE oder Metallteile. Gerät läuft nicht. Schonend, erfasst aber keine Teile, die erst unter Spannung zugeschaltet werden (Relais, Elektronik).

## Begriffe
- **Ableitstrom** – Strom, der im Betrieb über die Isolation gegen Erde abfließt.
- **Schutzleiterstrom** – der Teil davon, der über den PE fließt (SK I).
- **Berührungsstrom** – der Teil, der über einen Menschen fließen würde (SK II, Metallteile ohne PE).
- **Schutzleiterwiderstand** – Widerstand vom Steckerschutzkontakt bis zum Gehäuse.
- **Isolationswiderstand** – Widerstand der Isolation, je größer desto besser.
- **Schutzkleinspannung (SELV/PELV)** – höchstens 50 V AC bzw. 120 V DC, sicher getrennt (SK III).

## Typische Fehler
- **Direkt** gemessen an einer festgeschraubten Ständerbohrmaschine – der Wert ist zu klein.
- **Ersatz-Ableitstrom** an einem Gerät mit Relais – der Teil hinter dem Relais wird nicht erfasst.
- Verfahren **nicht ins Protokoll** geschrieben – bei der nächsten Prüfung sind die Werte nicht vergleichbar.`},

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
{id:"nr-m-ueberblick",kapitel:"maschinen",titel:"Maschinen prüfen – was gilt?",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 18.1"},{t:"Betriebssicherheitsverordnung (BetrSichV)",art:"Verordnung",stand:"3. Februar 2015, zuletzt geändert 27. Juli 2021",ab:"§ 3, § 14"},{t:"DIN VDE 0105-100/A1",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 5.3.3.101"},{t:"Messtechnik und Schutzmaßnahmen nach DIN VDE 0113-1",art:"Lehrgangsunterlage",stand:"Dezember 2026"}],inhalt:`[[maschineablauf]]

**Kurz gesagt:** Die VDE 0113-1 regelt, wie der **Hersteller** eine Maschine elektrisch prüft, bevor sie ausgeliefert wird. Für die **Wiederholungsprüfung** beim Kunden gilt sie nicht – da prüfen wir nach BetrSichV, DGUV Vorschrift 3 und VDE 0105-100.

## Warum?
Eine Maschine ist mehr als ein Gerät: viele Motoren, lange Leitungen, Steuerung, bewegte Teile. Wenn hier der Schutzleiter fehlt, steht im Fehlerfall ein ganzes Gestell unter Spannung, an dem Leute täglich arbeiten. Deshalb gibt es feste Prüfschritte, die bei jeder Maschine abgearbeitet werden.

## Was ist eine Maschine?
Ein Verbraucher mit mindestens einem beweglichen Teil – Werkzeugmaschinen, Pumpen, Kompressoren, Förderbänder, Hebezeuge, Lüftungs- und Kälteanlagen. Eine scharfe Grenze zu „Gerät“ oder „Anlage“ gibt es nicht. Maßgeblich ist, welche Schutzmaßnahmen verbaut sind.

## So gehst du vor
1. Klären: **Erstprüfung** (neu gebaut oder wesentlich umgebaut) oder **Wiederholungsprüfung** (läuft schon beim Kunden)?
2. Unterlagen besorgen: Schaltplan, letztes Protokoll, Herstellerangaben.
3. Prüfschritte in der Reihenfolge aus dem Bild abarbeiten.
4. Was nicht geprüft werden konnte, ausdrücklich ins Protokoll schreiben.

## Werte
Die Grenz- und Richtwerte stehen in den einzelnen Artikeln und gesammelt unter „Maschinen: Grenz- und Richtwerte“.

## Typische Fehler
- Wiederholungsprüfung wie eine Erstprüfung behandeln – mit Spannungsprüfung und allem. Das ist unnötig und kann Bauteile beschädigen.
- Umbau ohne Prüfung: Wer die Steuerung tauscht oder Leistung erhöht, kann rechtlich zum Hersteller werden. Dann gilt wieder die volle Erstprüfung – vorher mit dem Meister klären.
- Keine Unterlagen und trotzdem drauflos messen: Ohne Schaltplan weiß man nicht, welcher Wert zu erwarten ist.`},

{id:"nr-m-pe",kapitel:"maschinen",titel:"Prüfung 1: Schutzleiter durchgängig",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 18.2.2"},{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Tabelle NA.4"},{t:"Elektrische Erstprüfung von Maschinen (T. Buchner)",art:"Fachartikel, Elektropraktiker",stand:"Mai 2022"}],inhalt:`[[maschinepe]]

**Kurz gesagt:** Bei ausgeschalteter Maschine von der PE-Klemme der Einspeisung zu jedem Körper messen. Der Wert muss zu Länge und Querschnitt des Schutzleiters passen.

## Warum?
Bekommt ein Motorgehäuse Kontakt zu einer Phase, muss der Fehlerstrom über den Schutzleiter zurück zur Sicherung fließen – nur dann löst sie aus. Ist der PE unterbrochen oder hochohmig, bleibt das Gehäuse unter Spannung und der nächste, der es anfasst, schließt den Stromkreis. Prüfung 1 kommt deshalb immer **zuerst**: Erst wenn der PE stimmt, darf unter Spannung gemessen werden.

## So gehst du vor
1. Maschine freischalten und gegen Wiedereinschalten sichern.
2. Messgerät auf Niederohm (R_LO): Messstrom mindestens **0,2 A**, besser bis 10 A, Quelle 24 V.
3. Erste Messspitze an die **PE-Klemme der Einspeisung**.
4. Mit der zweiten jeden relevanten Körper anfahren: Motorgehäuse, Gestell, Schaltschranktür, Montageplatte, Bedienpult.
5. Kontaktstellen vorher blank machen – Farbe und Rost verfälschen den Wert.
6. Jeden Wert mit Messpunkt ins Protokoll.

## Werte
Die Norm gibt **keinen festen Grenzwert** vor. Rechne den erwarteten Wert aus:

R = Länge × Widerstand je Meter

Beispiel: 20 m PE mit 4 mm² → 20 m × 4,74 mΩ/m = 94,8 mΩ, also rund **0,09 Ω** plus Übergangswiderstände. Die Werte je Querschnitt stehen unter „Kupfer: Leiterwiderstand je Meter“.

## Typische Fehler
- **Parallelwege**: Maschinenbett, Kabelwannen oder Rohre leiten mit. Der Wert sieht gut aus, obwohl der eigentliche PE ab ist. Das Maschinenbett zählt **nicht** als Schutzleiter.
- **Temperatur vergessen**: Kupfer wird je Grad etwa 0,4 % hochohmiger. Im Winter bei 0 °C abgenommen, im Sommer bei 50 bis 70 °C Leitertemperatur gemessen: 20 bis 28 % mehr.
- **PE auf Lack geschraubt**, lockere Klemme, fehlende Kennzeichnung – oft schon beim Hinsehen zu finden.

> Tipp: Messpunkte dauerhaft markieren (E1, E2, E3 …) und die Werte der Erstprüfung mitführen. Dann sieht man bei jeder Prüfung sofort, ob sich etwas verändert hat.`},

{id:"nr-m-schleife",kapitel:"maschinen",titel:"Prüfung 2: Fehlerschleife & Abschaltzeit",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 18.2.3, Anhang A (Tabelle A.1)"},{t:"DIN VDE 0100-410",art:"Norm",stand:"Oktober 2018",ab:"Abschaltzeiten"},{t:"Anforderungen an die Prüfung von Maschinen (H. Abbas)",art:"Fachartikel, de",stand:"Heft 5/2024"}],inhalt:`[[maschineschleife]]

**Kurz gesagt:** Unter Spannung zwischen L und PE die Schleifenimpedanz Z_s messen. An Maschinen gilt: Z_s ≤ ⅔ × U_0 / I_a.

## Warum?
Bei einem Körperschluss fließen schnell ein paar hundert Ampere. Die Leitung heizt sich auf, ihr Widerstand steigt, der Strom sinkt. Reicht er dann nicht mehr für die magnetische Schnellauslösung, schaltet der Automat erst nach Sekunden thermisch ab – so lange steht das Maschinengehäuse unter Spannung. Der Faktor **⅔** sorgt dafür, dass es auch mit warmer Leitung noch reicht.

## So gehst du vor
1. **Prüfung 1 muss bestanden sein.**
2. Messgerät für Schleifenimpedanz (nach DIN EN 61557-3) zwischen **L und PE**.
3. Je Schutzeinrichtung an der **ungünstigsten Stelle** messen – meist am weitesten entfernt.
4. Gemessenes Z_s mit dem zulässigen Wert vergleichen.
5. Hat der Stromkreis eine **RCD**, ist die RCD-Prüfung maßgebend.

## Werte
**Beispiel LS C20:**
I_a = 10 × 20 A = 200 A
U_0 / I_a = 230 V / 200 A = 1,15 Ω
⅔ × 1,15 Ω = 0,7667 Ω → Z_s höchstens **0,77 Ω**

| Was wird versorgt | max. Abschaltzeit |
| --- | --- |
| Fest angeschlossen, weder bewegt noch in der Hand gehalten | 5 s |
| Steckdosen, Handgeräte, tragbar bei 230 V | 0,4 s |
| … bei 400 V | 0,2 s |
| … über 400 V | 0,1 s |

Weitere Z_s-Werte stehen unter „Maschinen: Grenz- und Richtwerte“.

## Typische Fehler
- **Messgerät rechnet ohne ⅔.** Viele Geräte nehmen den Grenzwert für Hausinstallationen. Bei Maschinen den Faktor selbst berücksichtigen.
- **Hinter dem Frequenzumrichter gemessen.** Dort geht die Schleifenmessung nicht. Bis zum Umrichter-Eingang messen; die Motorseite schützt der Umrichter – dazu müssen die Herstellerangaben vorliegen, sonst ist es ein Mangel.
- **Nicht am entferntesten Punkt gemessen** – dann ist der Wert zu gut.

> Wird die Abschaltzeit nicht erreicht: schnellere Schutzeinrichtung (zum Beispiel einstellbarer Leistungsschalter) oder zusätzlicher örtlicher Schutzpotentialausgleich.`},

{id:"nr-m-iso",kapitel:"maschinen",titel:"Isolationswiderstand an Maschinen",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 18.3"},{t:"Messtechnik und Schutzmaßnahmen nach DIN VDE 0113-1",art:"Lehrgangsunterlage",stand:"Dezember 2026"}],inhalt:`[[maschineiso]]

**Kurz gesagt:** Freigeschaltet, Elektronik ab, alle aktiven Leiter gebrückt und mit 500 V DC gegen PE messen. Sollwert mindestens 1 MΩ.

## Warum?
Die Isolationsmessung findet, was im Betrieb noch nicht auffällt: eingeklemmte Leitungen, Feuchtigkeit im Klemmkasten, angeschmorte Adern. So ein Fehler wird erst zum Körperschluss, wenn es zu spät ist. An Maschinen ist sie trotzdem nur eine **Kann-Prüfung** – weil Umrichter und Elektronik die 500 V nicht vertragen und die Maschine dafür stillstehen muss.

## So gehst du vor
1. Maschine freischalten und gegen Wiedereinschalten sichern.
2. Sicherungen ziehen, **N auftrennen**.
3. **Umrichter, Elektronik, Überspannungsableiter abklemmen.**
4. L1, L2, L3 und N brücken.
5. Mit 500 V DC gegen das Schutzleitersystem messen.
6. Brücke entfernen, alles wieder anklemmen, Funktion prüfen.

## Werte
| Was | Wert |
| --- | --- |
| Messspannung | 500 V DC |
| Sollwert | mindestens 1 MΩ |
| Praxis | meist über dem Messbereichsende |

Für einzelne Teile wie Stromschienen, Schleifleitungen oder Schleifringe lässt die Norm einen niedrigeren Mindestwert zu – Wert in der Norm nachlesen.

## Typische Fehler
- **Umrichter nicht abgeklemmt** – im besten Fall falscher Wert, im schlechtesten ein defekter Umrichter.
- **Brücke vergessen zu entfernen** oder N nicht wieder angeklemmt.
- **Sofort anfassen**: Nach der Messung kann die Leitung noch geladen sein. Warten, bis das Gerät null anzeigt.
- Maschine darf nicht stehen? Dann **Differenzstrom** messen – siehe eigener Artikel.`},

{id:"nr-m-spannung",kapitel:"maschinen",titel:"Spannungsprüfung & Restspannung",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 18.4 (Spannungsprüfung), 6.2.4 und 18.5 (Restspannung)"},{t:"DIN EN 50191 (VDE 0104)",art:"Norm",ab:"Prüfplatz für Hochspannung"}],inhalt:`[[restspannung]]

**Kurz gesagt:** Nach dem Ausschalten muss die Spannung innerhalb von 5 s unter 60 V fallen, an Steckern innerhalb von 1 s. Die Spannungsprüfung mit Hochspannung macht nur der Hersteller.

## Warum?
Kondensatoren – zum Beispiel im Zwischenkreis eines Umrichters – halten nach dem Ausschalten noch Spannung. Wer den Hauptschalter umlegt und sofort in den Schrank greift, kann sich trotzdem einen Schlag holen. Deshalb müssen sie sich schnell entladen – oder ein Schild muss sagen, wie lange man warten muss.

## Restspannung – so gehst du vor
1. Versorgung abschalten bzw. Stecker ziehen.
2. Nach **5 s** (bei Steckern nach **1 s**) an den aktiven Teilen die Spannung messen.
3. Liegt sie über 60 V: Gibt es ein dauerhaftes **Warnschild** mit Wartezeit am Gehäuse?

## Spannungsprüfung – nur bei der Erstprüfung
- Prüfspannung: **doppelte Bemessungsspannung oder 1000 V**, der größere Wert
- 50 Hz, Prüftrafo mit mindestens 500 VA, etwa **1 s**
- zwischen Hauptstromkreisen und Schutzleitersystem – kein Überschlag erlaubt
- nur an einem **Prüfplatz nach DIN EN 50191** und mit Unterweisung

## Werte
| Was | Wert |
| --- | --- |
| Restspannung allgemein | ≤ 60 V nach 5 s |
| Restspannung an Steckerstiften | ≤ 60 V nach 1 s, sonst fingersicher (IP2X) |
| Ausnahme | gespeicherte Ladung bis 60 µC |
| Spannungsprüfung | 2 × U_N, mindestens 1000 V, ca. 1 s |

## Typische Fehler
- **Umrichter-Wartezeit ignoriert**: Oft sind es mehrere Minuten – das Schild am Gerät gilt. Vor dem Arbeiten immer selbst Spannungsfreiheit feststellen.
- **Spannungsprüfung bei der Wiederholungsprüfung**: unnötig und riskant für die Bauteile.
- **Überspannungsableiter nicht abgeklemmt** vor der Spannungsprüfung – der zündet durch.`},

{id:"nr-m-funktion",kapitel:"maschinen",titel:"Funktionsprüfung & Not-Halt",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 18.6, Abschnitt 9.2 (Stopp-Kategorien)"},{t:"DIN EN ISO 13850",art:"Norm",ab:"Not-Halt, Gestaltungsleitsätze"},{t:"Systematische Maschinenprüfung (B. Landsiedel)",art:"Fachartikel, de",stand:"Heft 19/2023"}],inhalt:`[[stoppkategorie]]

**Kurz gesagt:** Am Ende jeder Prüfung alle Sicherheitsfunktionen ausprobieren – Not-Halt, Hauptschalter, Verriegelungen, RCD. Not-Halt muss mit Kategorie 0 oder 1 stoppen.

## Warum?
Messwerte zeigen, ob der Schutz gegen elektrischen Schlag stimmt. Aber eine Maschine verletzt Menschen auch durch **Bewegung** – Quetschen, Einziehen, Schneiden. Ein Not-Halt, der klemmt oder nur die Steuerung anhält, während der Motor weiterläuft, ist im Ernstfall nutzlos.

## So gehst du vor
1. Steuerung und Abläufe, **Drehrichtung** der Motoren.
2. **Hauptschalter**: trennt alle aktiven Leiter, abschließbar.
3. **Not-Halt** an jeder Befehlsstelle drücken – Maschine muss stoppen.
4. Not-Halt entriegeln – Maschine darf **nicht von selbst** wieder anlaufen.
5. **Verriegelungen** und Schutztüren, Zweihandschaltung, Betriebsartenwahl.
6. **RCDs**: Prüftaste und Auslösewerte; Steckdosen an der Maschine bis 32 A brauchen RCD 30 mA.

## Not-Halt oder Not-Aus?
| | Not-Halt | Not-Aus |
| --- | --- | --- |
| Zweck | gefährliche **Bewegung** stoppen | **elektrische** Energie abschalten |
| Wirkung | Stopp-Kategorie 0 oder 1 | Versorgung aus |

## Werte
- Kategorie **0**: Energie sofort weg, Maschine läuft aus
- Kategorie **1**: erst gesteuert bremsen, dann Energie weg
- Kategorie **2**: bremsen, Energie bleibt – für Not-Halt **nicht zulässig**
- Not-Halt-Taster **rot auf gelbem Grund**, gut erreichbar

## Typische Fehler
- **Wiederanlauf nach Entriegeln** – die Maschine läuft einfach weiter.
- Unklar, welcher Not-Halt welche Maschine stoppt – bei verketteten Anlagen gefährlich.
- Not-Halt wurde jahrelang nicht betätigt und klemmt. Wie oft geprüft wird, legt der Betreiber fest; der Fachartikel aus dem Lehrgang empfiehlt spätestens **alle 3 Monate** – eine Empfehlung, keine Normvorgabe.`},

{id:"nr-m-wiederholung",kapitel:"maschinen",titel:"Wiederholungsprüfung an Maschinen",norm:"DIN VDE 0105-100/A1, BetrSichV",quellen:[{t:"DIN VDE 0105-100/A1",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 5.3.3.101"},{t:"Betriebssicherheitsverordnung (BetrSichV)",art:"Verordnung",stand:"3. Februar 2015, zuletzt geändert 27. Juli 2021",ab:"§ 14"},{t:"DGUV Vorschrift 3",art:"Unfallverhütungsvorschrift",stand:"Fassung 1. Januar 1997",ab:"§ 5, Tabelle 1A"},{t:"Systematische Maschinenprüfung (B. Landsiedel)",art:"Fachartikel, de",stand:"Heft 19/2023"}],inhalt:`[[schnittstelle]]

**Kurz gesagt:** Bei uns der Normalfall. Erst die Schnittstelle zur Gebäudeinstallation festlegen, dann besichtigen, messen, erproben und alles mit Messwerten dokumentieren.

## Warum?
Maschinen werden mit der Zeit nicht sicherer: Leitungen scheuern, Klemmen lockern sich, jemand baut etwas um. Die Wiederholungsprüfung sucht genau diese Schäden aus dem Betrieb. Sie ist **keine Wiederholung der Erstprüfung**, sondern schaut gezielt auf das, was sich verändert haben kann.

## So gehst du vor
1. **Unterlagen** besorgen: Schaltplan, Protokoll der Erstprüfung, Herstellerangaben (bei Umrichtern unbedingt). Fehlen sie: erst Vorabuntersuchung – besichtigen, Zustand bewerten.
2. **Schnittstelle** festlegen: meist der Hauptschalter.
3. Mit dem Betreiber klären, ob und wann abgeschaltet werden darf.
4. **Besichtigen**: Schilder, Abdeckungen, Leitungen, PE-Anschlüsse, Einstellwerte von Motorschutz und Leistungsschalter.
5. **Schutzleiter** (Prüfung 1), dann **Schleifenimpedanz** (Prüfung 2).
6. **Isolation**, wenn freischaltbar – sonst Differenzstrom.
7. **RCDs** und **Funktionsprüfung** mit Not-Halt.
8. Protokoll mit allen Messwerten und Empfehlungen.

## Werte
- Prüffrist legt der Betreiber in der Gefährdungsbeurteilung fest. Orientierung DGUV Vorschrift 3: ortsfest **4 Jahre**, in Räumen besonderer Art **1 Jahr**.
- Darf nicht abgeschaltet werden: Spannungen L–L, L–N, L–PE und **N–PE** messen. Liegt N–PE deutlich über etwa **3 V**, stimmt im Netz etwas nicht – genauer untersuchen.
- Protokoll nach BetrSichV mindestens: Art, Umfang, Ergebnis, Name und Unterschrift.

## Typische Fehler
- **Klemmen unter Spannung nachziehen** – das ist Arbeiten unter Spannung und braucht eine eigene Ausbildung. Spannungsfrei nachziehen oder Thermografie.
- **Nicht dokumentiert, was nicht geprüft wurde** – im Schadensfall gilt dann: geprüft und für gut befunden.
- Messwerte nur als „i. O.“ notiert – beim nächsten Mal fehlt der Vergleich.`},

{id:"nr-m-ableit",kapitel:"maschinen",titel:"Betriebsbedingte Ableitströme",norm:"DIN EN 60204-1 (VDE 0113-1), DIN VDE 0100-530",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 8.2.6"},{t:"DIN VDE 0100-530",art:"Norm",ab:"Auswahl von RCDs"},{t:"Prüfung elektrischer Geräte nach DIN VDE 0701-0702, Teil 4 (E. J. Pott)",art:"Fachartikel, de",stand:"Heft 23-24/2016"},{t:"Betriebsbedingte Ableitströme",art:"Lehrgang, Flipchart-Skizze",stand:"Dezember 2026"}],inhalt:`[[ableitstrom]]

**Kurz gesagt:** Der Schutzleiter ist nie ganz stromlos. Filter, Netzteile, Umrichter und lange Leitungen schicken im Betrieb ständig einen kleinen Strom über den PE.

## Warum?
Solange der PE in Ordnung ist, merkt man davon nichts. Reißt er ab, sucht sich der Ableitstrom einen anderen Weg – über das Gehäuse und den Menschen, der es berührt. Und die Ableitströme vieler Geräte addieren sich: Hängen zu viele hinter einer RCD, löst sie „grundlos“ aus.

## Woher er kommt
- **Netzfilter**: Kondensatoren von L und N gegen PE (siehe Bild)
- **Schaltnetzteile, Umrichter, USV**: hochfrequente Anteile
- **Leitungen** selbst: als Faustwert etwa **1 mA je 100 m** bei 230 V
- lange geschirmte Motorleitungen hinter dem Umrichter

## So gehst du vor
1. Mit empfindlicher Zange um **alle aktiven Leiter** (Differenzstrom) oder direkt um den PE messen.
2. Maschine im **typischen Betrieb** – nur dann stimmt der Wert.
3. Wert dokumentieren und mit den letzten Prüfungen vergleichen.

## Werte
| Was | Wert |
| --- | --- |
| Geräte allgemein | Schutzleiterstrom höchstens 3,5 mA |
| Heizgeräte über 3,5 kW | 1 mA je kW, höchstens 10 mA |
| Summe hinter einer RCD (Faustregel) | unter 30 % von I_ΔN – bei 30 mA also unter 9 mA |
| Über 10 mA | besonderer Schutzleiter nötig |

## Typische Fehler
- **Falscher RCD-Typ** vor Umrichtern: einphasig Typ F, dreiphasig Typ B. Eine Typ-B-RCD darf nicht hinter Typ A oder F sitzen.
- Viele Umrichter-Verbraucher hinter **einer** 30-mA-RCD – sie löst ständig aus.
- Einzelwert ohne Vergleich bewertet: Entscheidend ist der **Verlauf** – steigt der Wert, lässt die Isolation nach.`},

{id:"nr-m-pe10",kapitel:"maschinen",titel:"Ableitströme über 10 mA: verstärkter Schutzleiter",norm:"DIN VDE 0100-540, DIN EN 60204-1",quellen:[{t:"DIN VDE 0100-540",art:"Norm",stand:"Juni 2012",ab:"Abschnitt 543.7"},{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 8.2.6"}],inhalt:`[[schutzleiterzehn]]

**Kurz gesagt:** Fließen im Betrieb mehr als 10 mA über den PE, muss der Schutzleiter besonders sicher sein – mindestens 10 mm² Kupfer oder ein zweiter, eigener Schutzleiter.

## Warum?
Bei 10 mA und mehr ist ein abgerissener Schutzleiter direkt gefährlich: Das Gehäuse liegt dann auf einer Spannung, die beim Berühren einen deutlich spürbaren bis gefährlichen Strom treibt. Ein dünner PE kann durch Vibration, Zug oder Korrosion abreißen – ein dicker oder doppelter so gut wie nicht.

## So gehst du vor
1. Ableitstrom ermitteln (Herstellerangabe oder Messung).
2. Über 10 mA: Ausführung des Schutzleiters prüfen – eine der Lösungen aus dem Bild.
3. Bei zwei Schutzleitern **beide einzeln** messen.
4. Warnhinweis am PE-Anschluss vorhanden?

## Werte
- Lösung 1: Schutzleiter mindestens **10 mm² Cu** (oder 16 mm² Al) auf der ganzen Länge
- Lösung 2: **zweiter Schutzleiter** mit mindestens gleichem Querschnitt bis dorthin, wo 10 mm² erreicht sind, mit **eigener Klemme**
- Nach VDE 0113-1 außerdem möglich: automatisch abschalten, wenn der PE unterbrochen wird
- Schild sinngemäß: **„Hoher Ableitstrom – vor dem Netzanschluss Schutzleiter anschließen“**

## Typische Fehler
- Beide Schutzleiter zusammen gemessen – der zweite täuscht einen intakten ersten vor.
- Zweiter PE unter dieselbe Klemme gelegt – dann ist es keine unabhängige Verbindung.
- Geräte mit „Hoher Ableitstrom“ von Unerfahrenen geprüft: Das gehört in die Hand einer erfahrenen Elektrofachkraft.`},

{id:"nr-m-differenz",kapitel:"maschinen",titel:"Differenzstrom statt Isolationsmessung",norm:"DIN VDE 0105-100/A1",quellen:[{t:"DIN VDE 0105-100/A1",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 5.3.3.101, Anhang NC"},{t:"DIN EN 61557-13",art:"Norm",ab:"Differenzstrom-Messzangen"},{t:"Differenzstromüberwachung anstatt Isolationsmessung an Maschinen",art:"Fachartikel, de",stand:"Heft 8/2022"}],inhalt:`[[maschinezange]]

**Kurz gesagt:** Darf die Maschine nicht stehen, misst man im laufenden Betrieb den Differenzstrom mit der Zange – oder überwacht ihn dauerhaft mit einem RCM.

## Warum?
Bei einer intakten Isolation fließt der Strom über L hin und über N zurück – in der Zange heben sich beide auf. Was übrig bleibt, fließt über PE oder Erde ab: Das ist der Anteil, der durch Ableitströme und Isolationsfehler entsteht. Steigt er, lässt die Isolation nach – und zwar **bevor** es zum Ausfall kommt. Seit 2017 erlaubt die VDE 0105-100/A1 das ausdrücklich statt der Isolationsmessung.

## So gehst du vor – Zange
1. Zange nach DIN EN 61557-13 mit mA-Bereich.
2. An der Einspeisung um **L1, L2, L3 und N** – nicht um den PE.
3. Maschine **im typischen Betrieb** laufen lassen.
4. Wert mit Datum notieren, mit den letzten Prüfungen vergleichen.
5. Messstelle markieren (zum Beispiel Aufkleber im Schaltschrank).

## So gehst du vor – dauerhafte Überwachung (RCM)
- Gerät nach DIN EN 62020 ist **ständig** eingeschaltet.
- Beim Überschreiten des Grenzwerts kommt **sofort eine Meldung**.
- Eine **Elektrofachkraft bewertet** die Meldung.
- Die Stromkreise wurden mindestens **einmal** mit der Isolationsmessung geprüft.

## Werte
Einen festen Grenzwert für die Wiederholungsprüfung gibt es nicht. Bewertet wird der **Verlauf** und die Herstellerangabe. Über 10 mA gelten die Regeln für den verstärkten Schutzleiter.

## Typische Fehler
- **PE mit in der Zange** – dann zeigt sie fast immer null.
- Gemessen, während die Maschine steht oder nur halb läuft – ausgeschaltete Kreise werden nicht erfasst.
- Einzelwert ohne Vergleich: Ohne frühere Werte weiß niemand, ob 3 mA viel oder wenig sind.`},

{id:"nr-m-pa",kapitel:"maschinen",titel:"Potentialausgleich an Maschinen",norm:"DIN EN 60204-1 (VDE 0113-1)",quellen:[{t:"DIN EN 60204-1 (VDE 0113-1)",art:"Norm",stand:"Juni 2026",ab:"Abschnitt 8.2"},{t:"Klare Anforderungen an den Potentialausgleich von Maschinen",art:"Fachartikel, Elektropraktiker",stand:"Heft 11/2026"},{t:"Einbeziehung von Körpern und leitfähigen Teilen in den Potentialausgleich",art:"DKE-Normenauslegung",stand:"2023"}],inhalt:`[[potentialausgleich]]

**Kurz gesagt:** Nicht jedes Stück Metall muss angeschlossen werden. Einbinden muss man, was ein **fremdes Potential** an die Maschine heranführen kann.

## Warum?
Fasst jemand gleichzeitig die Maschine und ein Rohr an, das von woanders geerdet ist, liegt er zwischen zwei Potentialen. Gegen diese Spannung hilft keine Sicherung – es gibt ja keinen Kurzschluss, den sie abschalten könnte. Nur eine Verbindung zwischen beiden Teilen, der Potentialausgleich, bringt sie auf das gleiche Potential.

## Neu in der Ausgabe 2026
Früher stand „leitfähige Teile der Maschine“ in der Norm – viele haben daraus „alles Metall anschließen“ gemacht. Jetzt heißt es: leitfähige Konstruktionsteile, **die für den Schutzpotentialausgleich verwendet werden**. Entscheidend ist, ob ein Teil ein fremdes Potential einschleppen kann.

## So gehst du vor
1. Leitfähige Teile im Umkreis von **2,5 m** um die Maschine anschauen – die gelten als gleichzeitig berührbar.
2. Bei jedem Teil fragen: Wo ist es geerdet? Kommt es aus einem anderen Gebäude oder von einem anderen Erder?
3. Ja → mit dem Schutzpotentialausgleich verbinden. Nein, es sitzt direkt am Maschinengestell → nicht extra nötig.
4. Querschnitt prüfen.

## Werte
- gleichzeitig berührbar: Abstand **unter 2,5 m**
- Potentialausgleichsleiter zu einem fremden leitfähigen Teil: mindestens **halber Querschnitt** des zugehörigen Schutzleiters

## Typische Fehler
- Kabelwannen, Kabelkanäle, Schirme, Elektroinstallationsrohre oder Schutzzäune **als Schutzleiter benutzt** – sie dürfen angeschlossen sein, ersetzen aber keinen PE.
- **Fremdes Potential übersehen**: Druckluftleitung vom Kompressor in Halle B, Wasser- oder Lüftungsleitungen aus einer zentralen Anlage.
- Aus Unsicherheit überall grün-gelbe Leitungen montiert – viel Aufwand, ohne dass es nötig ist.`},

/* ---------- Kapitel Messen & Prüfen: Geräte und Anlagen ---------- */
{id:"nr-g-ablauf",kapitel:"messen",titel:"Geräteprüfung Schritt für Schritt",norm:"DIN EN 50678 / 50699 (VDE 0701 / 0702)",quellen:[{t:"DIN EN 50699 (VDE 0702)",art:"Norm",stand:"Juni 2021",ab:"Wiederholungsprüfung"},{t:"DIN EN 50678 (VDE 0701)",art:"Norm",stand:"Februar 2021",ab:"Prüfung nach Instandsetzung"},{t:"DGUV Information 203-070",art:"DGUV Information",stand:"April 2026",ab:"Ablauf und Prüfprotokoll"}],inhalt:`[[geraeteablauf]]

**Kurz gesagt:** Neun Schritte in fester Reihenfolge. Jeder muss bestanden sein, bevor der nächste kommt. Fällt einer durch, ist das ganze Gerät durchgefallen.

## Warum?
Die Reihenfolge schützt dich: Erst wenn der Schutzleiter durchgeht und die Isolation stimmt, wird das Gerät an Netzspannung betrieben. Ein Gerät mit abgerissenem PE und Körperschluss stünde sonst während der Messung unter Spannung.

## So gehst du vor
1. **Besichtigen** – Leitung, Stecker, Gehäuse, Knickschutz, Aufschriften.
2. **Schutzleiter** – nur bei Teilen mit PE. Leitung dabei bewegen.
3. **Isolation** – SK I und II mit 500 V DC, SK III mit 250 V DC.
4. **Schutzleiterstrom** – SK I, Gerät eingeschaltet.
5. **Berührungsstrom** – an berührbaren Metallteilen ohne PE.
6. **Sichere Trennung** – bei Netzteilen und Ladegeräten mit SELV/PELV.
7. **Aufschriften** – lesbar, vollständig.
8. **Funktion** – Gerät tut, was es soll, Schalter schalten.
9. **Bewerten und dokumentieren** – Prüfplakette, Protokoll.

## Vor dem Messen klären
- Ist das Gerät **eindeutig gekennzeichnet**? Eigene Nummer, Barcode oder RFID – die Seriennummer allein reicht nicht.
- Darf es dort benutzt werden, wo es steht? Manche Geräte sind laut Anleitung nur für den Privatbereich.
- Steht es auf der Liste gefährlicher Produkte der **BAuA**?
- Welche leitfähigen Teile sind **berührbar**, und welche hängen am PE?

## Wer darf prüfen
- Nach **Instandsetzung** oder Änderung: Elektrofachkraft.
- **Wiederholungsprüfung**: auch eine elektrotechnisch unterwiesene Person mit geeignetem Prüfgerät, unter Leitung und Aufsicht einer Elektrofachkraft.

## Typische Fehler
- Isolation an **IT-Geräten** mit 500 V – dann besser aktiv messen.
- Gerät beim Ableitstrom **nicht eingeschaltet** – Teile hinter dem Schalter bleiben ungeprüft.
- Plakette geklebt, obwohl ein Schritt **nicht bestanden** war.`},

{id:"nr-g-fallen",kapitel:"messen",titel:"Geräteprüfung: Praxisfallen",norm:"DIN EN 50699 (VDE 0702)",quellen:[{t:"DIN EN 50699 (VDE 0702)",art:"Norm",stand:"Juni 2021",ab:"Messverfahren Schutzleiter-, Berührungsstrom"},{t:"DGUV Information 203-070",art:"DGUV Information",stand:"April 2026",ab:"Messmethoden"},{t:"Prüfung ortsveränderlicher Geräte",art:"Lehrgangsunterlage",stand:"Dezember 2026"}],inhalt:`[[netzverbund]]

**Kurz gesagt:** Der Messwert ist nur so gut wie die Messung. Parallelwege, falsche Polarität und ein ausgeschaltetes Gerät lassen kaputte Geräte gut aussehen.

## Warum?
Das Prüfgerät misst, was es sieht. Hängt ein PC über die Netzwerkleitung an einem geerdeten Switch, fließt der Messstrom über den Schirm – der Schutzleiter kann komplett fehlen, und der Wert ist trotzdem gut. So wird ein gefährliches Gerät mit Plakette zurückgegeben.

## Schutzleitermessung
- **Leitung bewegen** während der Messung – besonders am Stecker und an der Einführung. Schwankt der Wert, ist der PE beschädigt.
- Prüfstrom mindestens **0,2 A**. Mit 10 A werden Übergangswiderstände oft „freigebrannt“ – auf empfindlichen Oberflächen bleiben Brandspuren.
- **Netzverbund**: Datenleitungen (Netzwerk, Monitor, USB zu geerdeten Geräten) **abstecken**, sonst misst man den Schirm mit.

## Ableitströme
- Bei Schuko-Steckern **beide Polaritäten** messen. Ein Fehler an einer Seite der Heizwendel fällt sonst nur in der Hälfte der Fälle auf. Der höhere Wert zählt.
- **Direkte Methode** nur, wenn das Gerät isoliert steht.
- Schalter am Gerät **einschalten**, alle Stufen durchschalten.
- Kleine Werte nicht unterschätzen: 0,157 mA an einem Bügeleisen entsprechen 230 V / 0,157 mA = 1,465 MΩ Isolation. Ein intaktes Bügeleisen liegt bei über 300 MΩ.

## Isolation bei Heizgeräten
Heizelemente ziehen **Feuchtigkeit**. Ein kalt gelagerter Lötkolben zeigte 14 MΩ, im warmen Raum über 300 MΩ. Erst bewerten, wenn sich der Wert stabilisiert hat.

## Werte
- Schutzleiterstrom allgemein: **3,5 mA**
- Heizgeräte über 3,5 kW, Heizung an: **1 mA je kW**, höchstens 10 mA
- Berührungsstrom: **0,5 mA**

## Typische Fehler
- **Abnehmbare Geräteleitungen** nicht getrennt gekennzeichnet – sie wandern an andere Geräte.
- Verlängerungen mit **Elektronik** (Überspannungsschutz, Schalter mit LED) wie einfache Leitungen behandelt.`},

{id:"nr-a-besichtigen",kapitel:"messen",titel:"Anlagen besichtigen – Checkliste",norm:"DGUV Information 203-072",quellen:[{t:"DGUV Information 203-072",art:"DGUV Information",stand:"April 2021",ab:"Checkliste Besichtigung ortsfester Anlagen"},{t:"DIN VDE 0105-100/A1",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 5.3.3.101"},{t:"DIN VDE 0100-600",art:"Norm",stand:"Juni 2017",ab:"Abschnitt 6.4.2 (Besichtigen)"}],inhalt:`[[besichtigen]]

**Kurz gesagt:** Die Besichtigung findet die meisten Mängel – noch bevor gemessen wird. Diese Punkte gehören mindestens dazu.

## Warum?
Ein verschmorter Klemmenblock, eine fehlende Abdeckung oder ein LS mit zu großem Nennstrom fallen beim Messen oft nicht auf. Messen prüft Werte, Besichtigen prüft, ob die Anlage überhaupt so gebaut ist, wie sie sein muss.

## Unterlagen
- Liegt das **Protokoll der letzten Prüfung** vor – mit allen Messwerten?
- Sind Schaltpläne **vorhanden, aktuell und vollständig**?
- Sind Verteiler, Stromkreise, Klemmen, N und PE **gekennzeichnet**?

## Zugang
- Lässt sich die Anlage sicher bedienen, warten und prüfen?
- Ist der Fluchtweg frei, sind elektrische Betriebsräume **verschlossen**?

## Schutz gegen elektrischen Schlag
- **Basisschutz**: Abdeckungen und Isolierungen vollständig, keine offenen aktiven Teile.
- **Fehlerschutz**: Schutz- und Potentialausgleichsleiter fest angeschlossen, Querschnitt passend, richtig gekennzeichnet.
- Erder noch mit der **Haupterdungsschiene** verbunden? Wasser-, Gas- und Heizungsrohre im Potentialausgleich?
- PE und N **nicht vertauscht**, keine Sicherung und kein Schalter im PE oder PEN.
- **Schutzkontakte** wirksam – nicht verbogen, verschmutzt oder überstrichen.
- **Schutzeinrichtungen passend**: Nachträglich ein Umrichter eingebaut? Dann braucht es oft einen RCD Typ B.

## Anlagenschutz
- Leitungen nach Belastbarkeit und Spannungsfall ausreichend? LS richtig ausgewählt?
- **IP-Schutzart** passend? **Brandschottungen** vollständig?
- Spuren von **Überhitzung**: Verfärbung, Verformung, Brandgeruch?
- Sicherheitsausrüstung da: Schild „Nicht schalten“, Erdungs- und Kurzschließvorrichtung, NH-Aufsteckgriff mit Stulpe, Helm mit Gesichtsschutz?

## Typische Fehler
- Abdeckung **nicht abgenommen** – verschmorte Klemmen sieht man nur von innen.
- **Letztes Protokoll** nicht verlangt – dann fehlt der Vergleich.
- Mängel nur gemerkt statt **fotografiert**.`},

{id:"nr-a-fristen",kapitel:"messen",titel:"Prüffristen nach DGUV V3",norm:"DGUV Vorschrift 3, BetrSichV",quellen:[{t:"DGUV Vorschrift 3",art:"Unfallverhütungsvorschrift",stand:"Fassung 1. Januar 1997",ab:"§ 5, Tabellen 1A und 1B"},{t:"Betriebssicherheitsverordnung (BetrSichV)",art:"Verordnung",stand:"3. Februar 2015, zuletzt geändert 27. Juli 2021",ab:"§ 3 Abs. 6, § 14"},{t:"TRBS 1201",art:"Technische Regel für Betriebssicherheit",ab:"Prüfungen von Arbeitsmitteln"},{t:"DGUV Information 203-071",art:"DGUV Information",stand:"Januar 2020",ab:"Organisation der Prüfungen"}],inhalt:`[[fristen]]

**Kurz gesagt:** Die Prüffrist legt der Unternehmer in seiner Gefährdungsbeurteilung fest. Die Tabellen der DGUV V3 sind die bewährte Orientierung – wer sie einhält, ist auf der sicheren Seite.

## Warum?
Geräte und Anlagen nutzen sich ab. Eine Leitung auf der Baustelle wird täglich überfahren, geknickt und nass – eine Verteilung im Büro kaum. Deshalb wird auf der Baustelle viel öfter geprüft. Passiert ein Unfall und war die Frist überschritten, haftet der Unternehmer.

## Ortsfeste Anlagen und Betriebsmittel (Tabelle 1A)
| Was | Frist | Wer |
| --- | --- | --- |
| Anlagen und ortsfeste Betriebsmittel | 4 Jahre | Elektrofachkraft |
| in Räumen besonderer Art (VDE 0100 Gruppe 700) | 1 Jahr | Elektrofachkraft |
| RCD in nichtstationären Anlagen, Wirksamkeit | 1 Monat | EFK oder EuP mit Prüfgerät |
| RCD-Prüftaste, stationär | 6 Monate | Benutzer |
| RCD-Prüftaste, nichtstationär | arbeitstäglich | Benutzer |

## Ortsveränderliche Geräte (Tabelle 1B)
- **Richtwert 6 Monate**, auf Baustellen **3 Monate**.
- Liegt die **Fehlerquote unter 2 %**, darf die Frist verlängert werden.
- Höchstens: Baustelle, Werkstatt und Fertigung **1 Jahr**, Büro **2 Jahre**.

## Werte
Fehlerquote = defekte Geräte ÷ geprüfte Geräte
- 3 von 200 durchgefallen: 3 ÷ 200 = 1,5 % → Frist reicht.
- 9 von 200 durchgefallen: 9 ÷ 200 = 4,5 % → Frist verkürzen.

## Typische Fehler
- Frist **einfach aus der Tabelle** übernommen, ohne Gefährdungsbeurteilung – die Tabelle ist kein Gesetz.
- Bei 2 % Fehlerquote die Frist **verlängert, ohne es aufzuschreiben**.
- **Ständige Überwachung** (Isolationsüberwachung, Instandhaltung durch EFK) als Ersatz für Geräte angenommen – das gilt nur für ortsfeste Anlagen.`},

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
