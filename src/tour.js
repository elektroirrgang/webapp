/* ===== Präsentationsmodus (nur Entwickler, nur iPad und PC) =====
   Geführte Vorstellung der Apps für die große Tafel: Bildschirm wird abgedunkelt, ein Bereich hervorgehoben, daneben eine große Erklärkarte.
   Weiter/Zurück per Knopf, Wischen auf der Karte, Pfeiltasten, Leertaste oder Präsentations-Fernbedienung (Bild auf/ab).
   P oder Esc = Pause (frei zeigen und erklären), danach geht es an derselben Stelle weiter.
   Beispieldaten: Waren sie aus, schaltet die Präsentation sie ein und beim Beenden wieder aus. Von Hand eingeschaltete (Einstellungen › Entwickler) bleiben.
   Schritt: {v, id, vor:()=>ziel, tun:()=>…, ziel:"css, css", t:"Titel", x:"Text", d:["Punkt", …], kap:true (Kapitelfolie)}
   Ohne sichtbares Ziel steht die Karte groß in der Mitte. Am Ende einer App geht es in die nächste (?tour=<app>). */
const TOUR_APP=(()=>{ const p=location.pathname; return /\/evse\//.test(p)?"evse":/\/baustelle\//.test(p)?"baustelle":/\/echeck\//.test(p)?"echeck":"uebersicht"; })();
const TOUR_NAME={uebersicht:"Übersicht",evse:"EVSE",baustelle:"Baustelle",echeck:"Gebäudetechnik"};
const TOUR_FOLGE=["uebersicht","baustelle","evse","echeck"];
/* Tafel-Ansicht: welches Gerät spielt dieses Fenster? pc | handy | ipad – sonst "" (normale App).
   Handy/iPad-Kapitel laufen im Geräte-Rahmen, ihre Erklärkarte zeigt die Tafel daneben (TOUR_EXTERN). Jeder Rahmen merkt sich seine Präsentation getrennt. */
const TOUR_ROLLE=(()=>{ const n=String(window.name||""); return n==="vf-pc"?"pc":n.indexOf("vf-geraet:ipad")===0?"ipad":n.indexOf("vf-geraet")===0?"handy":""; })();
const TOUR_EXTERN=TOUR_ROLLE==="handy"||TOUR_ROLLE==="ipad";
const TOUR_SK="irrgang_tour"+(TOUR_EXTERN?":"+TOUR_ROLLE:""), TOUR_PULS="irrgang_tour_puls";
/* kleine Helfer für die Schritte (alle Funktionen der Apps sind hier sichtbar, aber nicht in jeder App vorhanden) */
const tourVg=id=>{ try{ if(typeof vgOpen==="function"&&DB.vorgaenge&&DB.vorgaenge.get(id)) vgOpen(DB.vorgaenge.get(id)); }catch(e){} };
const tourKlick=sel=>{ const el=[...document.querySelectorAll(sel)].find(x=>x.getBoundingClientRect().width>0); if(el) el.click(); return !!el; };
const tourMeldung=id=>{ try{ const m=DB.vorgaenge.get(id), r=m&&DB.vorgaenge.get(m.rahmenId); if(m&&r&&typeof mlDialog==="function") mlDialog(r,m); }catch(e){} };
const tourAnTab=t=>{ try{ META.anTab=t; }catch(e){} };
/* Verteilerplan: Blatt über den Reiter unten wählen (Nummern hängen vom Verteiler ab), Ansicht Plan/Tabelle/beides */
const tourVpBlatt=t=>{ try{ const b=[...document.querySelectorAll(".vpw-reiter button, .vpa-reiter button")].find(x=>x.textContent.includes(t)); if(b){ b.click(); b.scrollIntoView({block:"nearest",inline:"center"}); } }catch(e){} };
const tourVpAns=v=>{ try{ if(typeof vptAnsSetz==="function"&&(typeof VP==="undefined"||VP.ans!==v)) vptAnsSetz(v); }catch(e){} };
const TOUR_VPK={v:"vplan",g:"g-k_demo-k6",id:"dh-hv",zur:{v:"vt",g:"g-k_demo-k6",id:"dh-hv"}}, tourVpK=b=>()=>({...TOUR_VPK,b});
const tourLegAnsicht=a=>{ try{ if(META.legAnsicht!==a){ META.legAnsicht=a; if(typeof render==="function") render(); } }catch(e){} };
/* Kapitel (1.85.0): jede Vorführung lässt sich in Kapiteln zeigen – einzeln, der Reihe nach oder alles von vorne.
   k = Schlüssel, app = App, in der das Kapitel spielt, s = Untertitel in der Auswahl. Die Schritte tragen k (Kapitel). */
const KAPITEL=[
  {k:"einstieg",kurs:"grund",app:"uebersicht",t:"Einstieg",s:"Die vier Apps, ein Speicher, die Startseite"},
  {k:"auftraege",kurs:"grund",app:"uebersicht",t:"Aufträge und Kalender",s:"Vom Anruf bis zum Termin – am Beispiel Kessler"},
  {k:"privat",kurs:"grund",app:"uebersicht",t:"Privatkunde",s:"Familie Kessler: Haus, Dokumente, Prüfungen"},
  {k:"buero",kurs:"grund",app:"uebersicht",t:"Büro und Ablage",s:"Benachrichtigungen, Bibliothek, Statistik, Messgeräte"},
  {k:"konto",kurs:"grund",app:"uebersicht",t:"Konto und Einstellungen",s:"Profilbild, Name, Darstellung, Wünsche"},
  {k:"handbuch",kurs:"grund",app:"uebersicht",t:"Betriebshandbuch",s:"Wie wir arbeiten – Sicherheit, Baustelle, Material"},
  {k:"baustelle",kurs:"grund",app:"baustelle",t:"Baustelle",s:"Übergaben, Material und Notizen – Dachgeschoss Kessler, Halle 4"},
  {k:"evse",kurs:"evse",app:"evse",t:"Wallbox-Prüfung",s:"Wallbox Kessler, Ladeparks bei Nordhang – einer überfällig, einer neu"},
  {k:"echeck",kurs:"echeck",app:"echeck",t:"E-Check",s:"Installationsprüfung Haus Kessler – Gebäude, Messen, Mängel"},
  {k:"netzwerk",kurs:"echeck",app:"echeck",t:"Netzwerk und Geräte",s:"Netzwerkprüfung Haus Kessler, Geräteprüfung"},
  {k:"verteiler",kurs:"cad",app:"echeck",t:"Verteiler und Pläne",s:"Legende, Schrankansicht, QR-Aufkleber, NSHV und Verteilerplan"},
  {k:"vplan",kurs:"cad",app:"echeck",t:"Verteilerplan (CAD)",s:"Plansatz aus der Legende: Stromlaufplan, KNX-Aktor, Klemmenplan, Tabelle wie Excel, PDF"},
  {k:"knx",kurs:"knx",app:"echeck",t:"KNX",s:"KNX-Projekt Kessler: Topologie, Geräte, Programmieren"},
  {k:"industrie",kurs:"industrie",app:"uebersicht",t:"Industriekunde",s:"Kunststoffwerk Nordhang: Rahmenauftrag, Meldungen, Maschinen"},
  /* geraet: läuft in der Tafel-Ansicht auf dem Handy bzw. iPad, die Erklärkarte steht daneben */
  {k:"handy",kurs:"geraet",app:"uebersicht",geraet:"handy",t:"Am Handy",s:"Dock, Startseite anpassen, Anmelden, Scanner, Profilbild, Mitteilungen"},
  {k:"handybau",kurs:"geraet",app:"baustelle",geraet:"handy",t:"Baustelle am Handy",s:"Übergabe mit Fotos, Material, Notizen"},
  {k:"ipad",kurs:"geraet",app:"echeck",geraet:"ipad",t:"Am iPad",s:"Messen vor Ort, Schrankansicht, KNX programmieren, Netzwerk"}];
/* Kurse (Max 08.12.2026): die Kapitel in einen Grundkurs und Spezialkurse gebündelt – einzeln zeigbar, ganzer Kurs am Stück.
   Der Fortlauf bleibt im Kurs: am Kapitelende geht es zum nächsten Kapitel DESSELBEN Kurses, am Kursende ist Schluss. */
const KURSE=[
  {k:"grund",t:"Grundkurs",s:"Die vier Apps, der Alltag und das Büro"},
  {k:"evse",t:"Wallbox-Prüfung (EVSE)",s:"Prüfprotokolle für Ladeeinrichtungen nach Norm"},
  {k:"echeck",t:"E-Check & Netzwerk",s:"Installationsprüfung und Datenverkabelung"},
  {k:"cad",t:"Planungstool (Verteilerpläne)",s:"Verteiler, Legende und der CAD-Plansatz"},
  {k:"knx",t:"KNX",s:"Topologie, Geräte und Programmieren"},
  {k:"industrie",t:"Industriekunde",s:"Rahmenauftrag, Anlagen und Maschinen"},
  {k:"geraet",t:"Am Handy & iPad",s:"Vor Ort auf dem Gerät – läuft in der Tafel-Ansicht"}];
const kursVon=k=>{ const K=KAPITEL.find(x=>x.k===k); return K&&K.kurs||null; };
const kursKaps=kurs=>KAPITEL.filter(x=>x.kurs===kurs);
const TOURS={
  uebersicht:[
    {k:"einstieg",v:"start",kap:true,t:"Die Irrgang-Apps",x:"Vier Apps, ein Firmenkonto – vom ersten Anruf bis zum fertigen Prüfprotokoll. Alles greift ineinander, nichts wird doppelt erfasst.",d:["Übersicht – Büro, Aufträge, Kunden, Anlagen und Kalender","Baustelle – der Alltag draußen: Übergaben, Material, Notizen","EVSE – Wallbox-Prüfungen nach DIN VDE 0100-600 und 0100-722","Gebäudetechnik – Installation, Verteiler, Verteilerpläne, KNX, Netzwerk","Ein Login mit dem Microsoft-Firmenkonto – derselbe Stand auf Handy, iPad und PC"]},
    {k:"einstieg",v:"start",kap:true,t:"Zwei Beispielkunden",x:"Alles läuft an zwei erfundenen Kunden durch – ein Privathaus und ein Industriebetrieb, damit beide Welten vorkommen.",d:["Familie Kessler – Einfamilienhaus mit Keller, EG, OG und DG","PV mit Speicher, Wärmepumpe, Wallbox, KNX und Glasfaser","Laufende Baustelle: Ausbau Dachgeschoss","Kunststoffwerk Nordhang – Verwaltung, Spritzgusshallen, NSHV, Maschinen und ein Ladepark","Zwei Standorte: Werk Rommelsdorf und Lager Elsenroth"]},
    {k:"einstieg",v:"start",kap:true,t:"Ein Speicher für alles",x:"Alles liegt in unserem SharePoint. Die Apps arbeiten auch ohne Netz weiter und gleichen ab, sobald wieder Empfang da ist.",d:["Keine Zettel, keine WhatsApp-Fotos, kein Suchen auf fünf Geräten","Am Handy, iPad und PC derselbe Stand","Jeder meldet sich mit seinem Firmenkonto an","Im Büro liegen dieselben Ordner ganz normal im Explorer"]},
    {k:"einstieg",v:"start",ziel:"#navbar",t:"Die Bereiche",x:"Start, Aufträge, Kalender, Kunden und Bibliothek – in jeder App gleich aufgebaut.",d:["Am Handy unten die wichtigsten Bereiche, der Rest unter „Mehr“","Am iPad und PC alles oben bzw. links","Wer eine App kennt, findet sich in allen zurecht"]},
    {k:"einstieg",v:"start",ziel:".wg-raster, .apps",t:"Die Startseite",x:"Jeder sieht beim Öffnen sofort, was heute ansteht – ohne irgendwo hinzuklicken.",d:["Offenes Material, Aufträge, fällige Prüfungen und Fristen, laufende Baustellen","Über den Stift stellt sich jeder seine Startseite selbst zusammen","Karten verschieben, ein- und ausblenden – auf allen Geräten gleich"]},
    {k:"einstieg",v:"start",ziel:'.wg[data-w="material"]',t:"Material",x:"Was auf der Baustelle fehlt, kommt aus der Übergabe automatisch hier an – ohne Zettel ans Büro.",d:["Das Büro setzt auf „bestellt“ und „da“","Wer angefordert hat, bekommt Bescheid, sobald es da ist","„Aus dem Lager“ – dann wird nichts bestellt","Großhändler sind EGU und Sonepar"]},
    {k:"einstieg",v:"start",ziel:'.wg[data-w="pruefungen"], .wg[data-w="fristen"]',t:"Prüfungen und Fristen",x:"Wiederholungsprüfungen aus EVSE, Gebäudetechnik und den Maschinen der Kunden – rechtzeitig sichtbar, bevor etwas überfällig wird.",d:["Rot: überfällig – z. B. der Ladepark und zwei Maschinen bei Nordhang","Gelb: bald fällig","Antippen führt direkt zur Prüfung","Das Büro macht aus einer fälligen Prüfung mit einem Tipp einen Auftrag"]},
    {k:"auftraege",v:"auftraege",ziel:".vg-tafel, .vt, .vg-l, #res",t:"Aufträge",x:"Jeder Auftrag läuft als Karte von links nach rechts durch – jeder sieht sofort, wo etwas steht.",d:["Anruf → Anfrage ans Büro → Auftrag mit SCC-Nummer → Termin → erledigt","Hängt eine Karte zu lange, wird sie markiert","Karten lassen sich in die nächste Spalte ziehen","Am PC die ganze Tafel, am Handy als Liste"]},
    {k:"auftraege",v:"auftraege",tun:()=>tourVg("demo-v6"),vg:true,ziel:".vp",t:"Ein Auftrag im Detail",x:"Familie Kessler – zweite Wallbox in der Garage. Alles zum Auftrag an einer Stelle.",d:["Verlauf: wer hat wann was gemacht","Zuständig, Termin, Notizen und Fotos","Mit dem Termin wird daraus eine Baustelle","Kunde, Adresse und Anlage hängen direkt dran"]},
    {k:"auftraege",v:"auftraege",ziel:"#fab",t:"Neuer Vorgang",x:"Ein Anruf kommt rein: hier tippen, Kunde und Anliegen eintragen, fertig.",d:["Die Telefonnummer schlägt den passenden Kunden vor","Das Büro bekommt die Anfrage und erteilt den Auftrag","Neuer Kunde? Direkt aus dem Vorgang anlegen"]},
    {k:"auftraege",v:"kalender",ziel:".kal-woche, .kal-monat, .kal-seite",t:"Kalender",x:"Die eigenen Outlook-Termine und alle Auftragstermine an einer Stelle – ohne Outlook zu öffnen.",d:["Rot: mein Outlook · Blau: Termine aus Aufträgen","Termin anlegen, ändern, löschen – landet direkt in Outlook","Kollegen unter „Mit“ bekommen die Einladung","Woche, Monat oder Tag"]},
    {k:"industrie",v:"kunde",id:"demo-k7",ziel:".infok2",t:"Industriekunde",x:"Kunststoffwerk Nordhang – Spritzgießbetrieb mit zwei Standorten.",d:["Ansprechpartner mit Rolle: Haustechnik, Produktion, Einkauf","Melder für den Rahmenauftrag","Standorte: Werk Rommelsdorf und Lager Elsenroth","Gebäude, Verteiler und Maschinen je Standort"]},
    {k:"industrie",v:"auftraege",ziel:".ml-chip",t:"Rahmenauftrag und Meldungen",x:"Ein Rahmenauftrag fürs Jahr, darunter jede kleine Meldung.",d:["Wer hat gemeldet – Haustechnik, Schichtleitung, Gebäudeservice","Bauteil, Ebene und Maschine","Ergebnis, Zeit und Material – auch „kein Befund“"]},
    {k:"industrie",v:"auftraege",tun:()=>tourMeldung("demo-m2"),auf:true,ziel:"#dlg .dlg, #dlg",t:"Eine Meldung",x:"Störung an der Spritzgießmaschine M-17.1 in Halle 3.",d:["Ort per Antippen: Bauteil H, Level 1 – kurz „H1“","Maschine aus der Anlagenliste des Kunden","Zuständig, noch zu tun, mitbringen – oder „aus dem Lager“"]},
    {k:"industrie",v:"kunde",id:"demo-k7",ziel:'[data-act="anAuf"]',t:"Anlagen",x:"Gebäude, Verteiler und Maschinen des Kunden – je Standort getrennt.",d:["Bauteile und Ebenen mit Kürzel: A1 = Verwaltung 1. OG, H1 = Halle 3","Fällige Prüfungen auf einen Blick","Jede Maschine mit Versorgungsweg und Prüffrist"]},
    {k:"industrie",v:"anl",id:"demo-s7",tun:()=>tourAnTab("masch"),ziel:"#anRes, .an-seite",t:"Maschinen",x:"Werk Rommelsdorf: jede Maschine mit Nummer, Ort und Prüffrist.",d:["Nach Bauteil und Ebene sortiert","Prüffrist: grün, bald fällig, überfällig – K-1 und M-11.2 sind drüber","Suchen nach Nummer oder Bezeichnung"]},
    {k:"industrie",v:"anl",id:"demo-s7",tun:()=>tourAnTab("vt"),ziel:".an-baum, #res",t:"Verteiler",x:"Von der NSHV bis zum Steuerschrank der Maschine.",d:["NSHV → UV-H1-03 → Steuerschrank M-17.1","Jeder Verteiler mit Einspeisung und Abgang","Wie viele Maschinen dranhängen","NH-Sicherungslasttrennschalter in der NSHV"]},
    {k:"industrie",v:"masch",id:"demo-an1",ziel:".an-weg",t:"Eine Maschine",x:"M-17.1 Spritzgießmaschine – woher kommt der Strom?",d:["Versorgungsweg: NSHV Q 12 › UV-H1-03 Q 3 › Maschine","Absicherung und Zuleitung","Stammdaten: Hersteller, Typ, Baujahr, Leistung"]},
    {k:"industrie",v:"masch",id:"demo-an1",ziel:"#app .narrow, #res",t:"Änderungen und Prüfungen",x:"Was wurde an der Maschine geändert, wann wurde sie geprüft?",d:["Änderungsprotokoll mit Grund und Monteur","Prüfungen mit Ergebnis und nächster Frist","Dokumente landen im Kundenordner unter Standort › Maschine"]},
    {k:"industrie",v:"anl",id:"demo-s8",tun:()=>tourAnTab("masch"),ziel:"#anRes, .an-seite",t:"Zweiter Standort",x:"Lager Elsenroth – hier gibt es auch eine „M-17.1“: das Hubtor.",d:["Gleiche Nummer, anderer Standort – wird nie vermischt","Auch in der Bibliothek getrennte Ordner","Jeder Standort mit eigenen Verteilern und Fristen"]},
    {k:"privat",v:"kunde",id:"demo-k6",ziel:".infok2",t:"Privatkunde",x:"Jonas Kessler – Einfamilienhaus mit Keller, EG, OG und DG. Alles zum Kunden auf einen Blick.",d:["Anrufen, E-Mail und Route mit einem Tipp","PV mit Speicher, Wärmepumpe, Wallbox, KNX und Glasfaser","Laufende Baustelle: Ausbau Dachgeschoss","Ansprechpartner und Zugang stehen beim Kunden"]},
    {k:"privat",v:"kunde",id:"demo-k6",ziel:"#app .narrow, #res",t:"Alles zum Haus",x:"Dokumente, Fotos, Prüfungen und Anlagen an einer Stelle – egal aus welcher App sie kommen.",d:["Wallbox-Prüfung aus EVSE, E-Check aus der Gebäudetechnik","Wärmepumpe, Wallbox und PV als Anlagen mit Frist","Aufträge und Baustellen des Kunden","Alle PDFs liegen im Kundenordner im SharePoint"]},
    {k:"buero",v:"meldungen",ziel:".ml-kats, #mlSeite, .ml-wrap",t:"Benachrichtigungen",x:"Was einen selbst betrifft – nach Bereichen sortiert, damit nichts untergeht.",d:["Meldungen, Aufträge, Material, Baustellen, Prüfungen, Wünsche","Antippen führt direkt hin","Am PC links die Bereiche, rechts die Liste","Gelesen/ungelesen auf allen Geräten gleich"]},
    {k:"buero",v:"bibliothek",ziel:".bib-kopf, #res",t:"Bibliothek",x:"Alle Dokumente, Fotos und Protokolle – sortiert nach Kunde, direkt aus dem SharePoint.",d:["Feste Ordner: Angebote, Pläne, Prüfprotokolle, Fotos …","Echtes SharePoint – im Büro genauso im Explorer","Vorschaubilder der PDFs","Industriekunden nach Standort getrennt"]},
    {k:"buero",v:"uebersicht",ziel:"#res, #app .narrow",t:"Statistik",x:"Wie läuft es? Aufträge, Prüfungen und Baustellen in Zahlen.",d:["Je Woche und Monat","Nur für Chef und Büro"]},
    {k:"buero",v:"geraete",ziel:"#res, #app .narrow",t:"Messgeräte",x:"Unsere Prüfgeräte mit Kalibrierfrist – damit nie mit einem überfälligen Gerät gemessen wird.",d:["Wann muss welches Gerät zur Kalibrierung","Wird in den Prüfprotokollen automatisch eingetragen","z. B. Wiha MFT one und Fluke FEV300"]},
    {k:"konto",v:"start",ziel:"#avBtn:not([hidden]), .sf-ich",t:"Konto und Einstellungen",x:"Unten links das eigene Bild – dahinter Profil und Einstellungen.",d:["Chef und Büro verwalten Mitarbeiter und Rechte","„Wünsche und Feedback“ – jeder kann Ideen eintragen und abstimmen","Abmelden und Gerät wechseln"]},
    {k:"konto",v:"konto",ziel:".pf-karte, .pf-seite",t:"Mein Profil",x:"Jeder pflegt sein Profil selbst.",d:["Auf das Bild tippen: Profilbild aus Kamera oder Galerie, direkt zuschneiden","Vorname, Nachname und „So möchte ich begrüßt werden“ – z. B. Max","Den Namen sehen die Kollegen bei „Dabei“ und als Ersteller"]},
    {k:"konto",v:"mehr",ziel:".konto-s, #app .narrow",t:"Einstellungen",x:"Alles an einer Stelle – in allen vier Apps gleich aufgebaut.",d:["Darstellung: hell oder dunkel, Textgröße","Apps: mit einem Tipp in die anderen Apps","Dieses Gerät: Benachrichtigungen und Speicher","Mitmachen: Wünsche und Feedback"]},
    {k:"handbuch",v:"hb",ziel:"#app .narrow, #res",t:"Betriebshandbuch",x:"Wie wir arbeiten – nachlesen am Handy, auf der Baustelle, ohne Ordner.",d:["Allgemeines, Sicherheit, Baustelle, Material …","Neu oder geändert steht oben","Chef und Büro geben Artikel frei – mit Stand und Datum","Unser Assistent Elio zieht seine Antworten daraus"]},
    {k:"handbuch",vor:()=>({v:"hb",id:"hb-5sr"}),ziel:"#app .narrow",t:"Ein Artikel",x:"Die fünf Sicherheitsregeln – mit Schaubild.",d:["Checklisten zum Abhaken vor Ort","Verweise auf andere Artikel","Am Handy genauso lesbar"]},
    {k:"handy",kap:true,t:"Am Handy",x:"Die Apps sind fürs Handy gemacht – als App auf dem Home-Bildschirm.",d:["iPhone: schwebendes Dock wie im App Store","Android: Leiste unten wie gewohnt","Alles mit dem Daumen erreichbar"]},
    {k:"handy",v:"start",ziel:"nav.navbar",t:"Das Dock",x:"Unten die wichtigsten Bereiche – Start, Aufträge, Kunden, Bibliothek, Produkte.",d:["Am iPhone: Pille gedrückt halten und zur Seite ziehen wechselt den Bereich","Der Rest steht als Karten auf der Startseite"]},
    {k:"handy",v:"start",tun:()=>tourKlick('[data-act="dbAnpassen"]'),ziel:".wg-raster, .apps, #app .narrow",t:"Startseite anpassen",x:"Den Stift antippen – Karten verschieben, ein- und ausblenden.",d:["Gedrückt halten und ziehen","„Fertig“ speichert – auf allen Geräten gleich","Jeder sieht, was er braucht"]},
    {k:"handy",v:"start",tun:()=>tourKlick('[data-act="dbFertig"]'),ziel:".robanner, #app .narrow",t:"„Du bist abgemeldet“",x:"Steht das oben, ist die Anmeldung abgelaufen – arbeiten geht trotzdem weiter.",d:["Alles bleibt erst einmal auf dem Handy","„Anmelden“ tippen und das Firmenkonto wählen","Danach gleicht die App alles von selbst ab"]},
    {k:"handy",v:"start",ziel:"#qrBtn",t:"Scanner",x:"Oben rechts: QR-Aufkleber am Verteiler oder an der Wallbox scannen.",d:["Die App öffnet genau diesen Verteiler","Neuer Aufkleber: die App fragt, wo er klebt"]},
    {k:"handy",v:"konto",ziel:".pf-karte, .pf-seite",t:"Profilbild am Handy",x:"Auf das Bild tippen – Foto machen oder aus der Galerie nehmen, dann zuschneiden.",d:["Verschieben und zoomen mit zwei Fingern","„So möchte ich begrüßt werden“: so spricht dich die App an"]},
    {k:"handy",v:"meldungen",ziel:".ml-kats, #mlSeite, .ml-wrap, #app .narrow",t:"Mitteilungen",x:"Neue Meldung, Material da, Auftrag zugewiesen – kommt als Mitteilung aufs Handy.",d:["Antippen führt direkt hin","Am iPhone geht das nur mit der App auf dem Home-Bildschirm – dann Mitteilungen erlauben"]}],
  baustelle:[
    {k:"baustelle",kap:true,t:"Baustelle",x:"Die App für den Alltag draußen – vom Handy aus, auch ohne Netz.",d:["Baustellen mit Übergaben und Fotos","Material direkt ans Büro","Notizen, Checklisten und Skizzen","Alles gleicht ab, sobald wieder Empfang da ist"]},
    {k:"baustelle",v:"start",ziel:"#navbar",t:"Die Bereiche",x:"Baustellen, Aufträge, Notizen, Material, Kunden und Bibliothek.",d:["Am Handy unten, am iPad und PC oben","Dieselben Aufträge und Kunden wie in der Übersicht"]},
    {k:"baustelle",v:"start",ziel:"#res, #app .narrow",t:"Laufende Baustellen",x:"Alle Baustellen mit dem letzten Stand – wer war zuletzt da, was ist offen.",d:["Dachgeschoss Kessler und Halle 4 bei Nordhang","Wer war zuletzt dort, was ist offen","Antippen öffnet die Baustelle","Suchen nach Kunde oder Ort"]},
    {k:"baustelle",v:"baustelle",id:"demo-b1",ziel:".infok2, #app .narrow",t:"Eine Baustelle",x:"Ausbau Dachgeschoss bei Familie Kessler – alles zur Baustelle an einer Stelle.",d:["Adresse mit Route, Ansprechpartner, Schlüssel","Auftragsnummer und Kunde","Dokumente und Pläne aus der Bibliothek","Übergaben der Kollegen mit Datum und Kürzel"]},
    {k:"baustelle",v:"baustelle",id:"demo-b1",ziel:".ek-z",t:"Übergaben",x:"Jeden Tag kurz festhalten, was gemacht wurde – der nächste Kollege weiß sofort Bescheid.",d:["Wer war dabei – die Kürzel neben dem Datum","Der neueste Stand steht oben","Stand, Offen und Material je Übergabe"]},
    {k:"baustelle",v:"baustelle",id:"demo-b1",tun:()=>{ try{ const e=DB.eintraege.get("demo-e1"); if(e&&typeof ekZeigen==="function") ekZeigen(e); }catch(_){} },auf:true,ziel:"#dlg .dlg, #dlg",t:"Eine Übergabe",x:"Leerrohre im DG verlegt, Dosen gesetzt.",d:["Stand: was gemacht wurde","Offen: was der nächste Kollege wissen muss","Material für morgen und Fotos"]},
    {k:"baustelle",v:"baustelle",id:"demo-b1",ziel:'[data-act="neuerEintrag"]',t:"Neue Übergabe",x:"Ein Tipp, drei Felder – in zwei Minuten erledigt.",d:["Fehlendes Material geht automatisch als Anforderung ans Büro","Fotos aus der Kamera oder Galerie","Tippen oder diktieren","Der nächste Kollege weiß sofort Bescheid"]},
    {k:"baustelle",v:"baustelle",id:"demo-b2",ziel:".infok2, #app .narrow",t:"Industrie-Baustelle",x:"Halle 4 bei Nordhang: neue Unterverteilung für zwei Spritzgießmaschinen.",d:["Hinweise zum Werk: Pförtner, Unterweisung","Material: NYY-J 5×25, Kabelrinne – schon bestellt","Eigener Ansprechpartner in der Produktion"]},
    {k:"baustelle",v:"notizen",ziel:"#res, #app .narrow",t:"Notizen",x:"Eigene Notizen, Checklisten, Skizzen und Fotos – privat oder geteilt.",d:["Privat, mit Kollegen oder der ganzen Firma geteilt","Planungstafel für die Woche","Skizzen mit dem Stift auf dem iPad"]},
    {k:"baustelle",v:"material",ziel:"#res, #app .narrow",t:"Material",x:"Alle Anforderungen mit Stand.",d:["angefordert → bestellt → da","Zu welcher Baustelle es gehört","Bescheid, sobald das Büro bestellt hat"]},
    {k:"baustelle",v:"auftraege",ziel:"#res, #app .narrow",t:"Aufträge",x:"Dieselben Aufträge wie in der Übersicht.",d:["Mit Termin wird daraus eine Baustelle","Ist die Baustelle fertig, ist der Auftrag erledigt"]},
    {k:"handybau",kap:true,t:"Baustelle am Handy",x:"Draußen zählt jede Minute – die Übergabe dauert zwei.",d:["Funktioniert auch ohne Netz","Fotos direkt aus der Kamera","Material geht automatisch ans Büro"]},
    {k:"handybau",v:"start",ziel:"#res, #app .narrow",t:"Meine Baustellen",x:"Oben die eigenen Aufträge, darunter alle laufenden Baustellen.",d:["Erledigt melden mit einem Tipp","Suchen nach Kunde oder Ort"]},
    {k:"handybau",v:"baustelle",id:"demo-b1",ziel:".infok2, #app .narrow",t:"Dachgeschoss Kessler",x:"Alles zur Baustelle: Adresse mit Route, Notizen, Übergaben.",d:["Schlüssel und Ansprechpartner stehen in der Notiz","Übergaben der Kollegen mit Kürzel"]},
    {k:"handybau",v:"baustelle",id:"demo-b1",ziel:'[data-act="neuerEintrag"]',t:"Übergabe schreiben",x:"Stand, Offen, Material – tippen oder diktieren, Fotos dazu.",d:["Fehlendes Material geht als Anforderung ans Büro","Der nächste Kollege weiß sofort Bescheid"]},
    {k:"handybau",v:"material",ziel:"#res, #app .narrow",t:"Material",x:"Was angefordert ist – und ob es bestellt oder schon da ist.",d:["Bescheid, sobald das Büro bestellt hat","„Aus dem Lager“ – dann wird nichts bestellt"]}],
  evse:[
    {k:"evse",kap:true,t:"EVSE – Wallbox-Prüfung",x:"Prüfprotokolle für Ladeeinrichtungen – Schritt für Schritt geführt, am Ende ein fertiges PDF für den Kunden.",d:["Erstprüfung nach DIN VDE 0100-600, Ladeeinrichtung nach 0100-722","Wiederholungsprüfung nach DIN VDE 0105-100","Jeder Messwert mit Grenzwert – grün heißt im Grenzwert","Mit Wiha MFT one und Fluke FEV300","Das PDF geht am Ende an info@ zur Rechnung"]},
    {k:"evse",v:"start",ziel:"#navbar",t:"Die Bereiche",x:"Start, Kunden, Prüfungen, Fällig, Katalog und Bibliothek.",d:["Am Handy unten, am iPad und PC oben","Gleich aufgebaut wie die anderen Apps"]},
    {k:"evse",v:"pruefungen",ziel:"#res",t:"Prüfungen",x:"Alle Prüfungen mit Stand – in Arbeit, mit Mängeln oder fertig.",d:["In Arbeit, mit Mängeln, fertig","Filter nach Prüfart und Prüfer","Antippen öffnet die Prüfung"]},
    {k:"evse",v:"pruefungen",tun:()=>{ if(typeof oeffne==="function") oeffne("demo-p6"); },ziel:"#app .narrow, #app",t:"Wallbox Kessler",x:"KEBA in der Garage – Erstprüfung, fertig mit Unterschrift. So sieht ein abgeschlossenes Protokoll aus.",d:["Prüfer, Messgerät und Adapter sind vorbelegt","Die Daten der Wallbox kommen aus dem Katalog","Schutz: RCD Typ A plus 6-mA-DC-Erkennung (RDC-DD)","Das fertige PDF liegt im Kundenordner"]},
    {k:"evse",v:"pruefungen",tun:()=>{ if(typeof oeffne==="function"){ oeffne("demo-p6"); go({v:"saeule",si:0,st:"lp0"}); } },ziel:"#app .narrow, #app",t:"Messen",x:"Jeder Messwert mit Sollwert – grün heißt im Grenzwert, rot heißt Mangel.",d:["Schutzleiter, Isolation, Schleifenimpedanz Zs, RCD-Auslösung","Zs zulässig wird aus der Absicherung berechnet","Fehlersimulation mit dem FEV300: Ladezustände A/B/C, PE- und DC-Fehler","RCD-Auslösezeit und -strom je Typ"]},
    {k:"evse",v:"pruefungen",tun:()=>{ if(typeof oeffne==="function") oeffne("demo-p1"); },ziel:"#app .narrow, #app",t:"Ladepark Nordhang",x:"Neuer Besucherparkplatz mit zwei Ladepunkten – die Erstprüfung läuft heute.",d:["Mehrere Ladepunkte in einer Prüfung","Ladepunkt B1 schon teilweise gemessen, B2 noch offen","Kunde › Standort › Ladepark – sauber getrennt","Jeder Ladepunkt mit eigener Absicherung und RCD"]},
    {k:"evse",v:"pruefungen",ziel:"#fab",t:"Neue Prüfung",x:"Kunde, Standort, Wallbox wählen – los geht’s, der Ablauf führt durch.",d:["Wiederholungsprüfung: alte Prüfung lange drücken","Werte der letzten Prüfung als Vergleich","Wallbox aus dem Katalog oder neu anlegen"]},
    {k:"evse",v:"faellig",ziel:"#res, #app .narrow",t:"Fällige Prüfungen",x:"Welche Wallboxen wieder geprüft werden müssen – nach Fälligkeit sortiert.",d:["Der Mitarbeiterparkplatz bei Nordhang ist überfällig","Das Büro macht daraus direkt einen Auftrag","Wiederholung gewerblich in der Regel jährlich"]},
    {k:"evse",v:"katalog",ziel:"#res, #app .narrow",t:"Wallbox-Katalog",x:"Wallbox-Typen mit Datenblatt, Leistung und Schutzeinrichtung – einmal angelegt, immer wieder da.",d:["Einmal angelegt, bei jeder Prüfung wieder da","Gerätesuche über die Seriennummer","Leistung, Phasen, RCD- und DC-Schutz je Typ"]},
    {k:"evse",v:"bibliothek",ziel:".bib-kopf, #res",t:"Protokolle",x:"Fertige Protokolle liegen als PDF im Kundenordner.",d:["Unter „Prüfprotokolle“","Gehen automatisch an info@ zur Rechnung","Der Chef prüft und gibt sie mit der Rechnung an den Kunden"]}],
  echeck:[
    {k:"echeck",kap:true,t:"Gebäudetechnik",x:"Installation, Verteiler, KNX und Netzwerk – mit Gebäudeaufbau und einem Protokoll am Ende.",d:["Installation nach DIN VDE 0100-600 (Erstprüfung) / 0105-100 (Wiederholung)","Ortsveränderliche Geräte nach DIN VDE 0701-0702","KNX-Projekte und Netzwerkverkabelung","Ein Gebäude – genutzt von Prüfung, Verteiler, KNX und Netzwerk"]},
    {k:"echeck",v:"anlagen",ziel:"#navbar",t:"Die Bereiche",x:"Installation, Geräte, Netzwerk, Pläne, Kunden und Bibliothek.",d:["Am Handy unten, am iPad und PC oben","Gleich aufgebaut wie die anderen Apps"]},
    {k:"echeck",v:"anlagen",ziel:"#res, #app .narrow",t:"Installationsprüfung",x:"Alle Prüfungen der Elektroanlage mit Stand und nächster Frist.",d:["Mit Stand und nächster Frist","Antippen öffnet die Prüfung","Wiederholung nach DIN VDE 0105-100"]},
    {k:"echeck",v:"ec",id:"demo-ec-anl",tab:"auftrag",ziel:"#app .narrow, #res",t:"Haus Kessler",x:"E-Check des Einfamilienhauses – Schritt für Schritt von links nach rechts.",d:["Auftrag, Gebäude, Besichtigung, Messen, Abschluss","Oben der Fortschritt: Stromkreise, Messpunkte, Mängel","Besichtigen, Erproben, Messen – der Ablauf führt durch","Messgerät mit Kalibrierung ist vorbelegt"]},
    {k:"echeck",v:"ec",id:"demo-ec-anl",tab:"gebaeude",ziel:"#app .narrow, #res",t:"Das Gebäude",x:"KG, EG, OG, DG und Garage – mit Räumen, Verteilern und Stromkreisen.",d:["Einmal erfasst – bei der nächsten Prüfung wieder da","Dasselbe Gebäude wie bei KNX und Netzwerk","Räume, Verteiler und Stromkreise hängen zusammen"]},
    {k:"echeck",v:"ec",id:"demo-ec-anl",tab:"messen",ziel:"#app .narrow, #res",t:"Messen",x:"Je Stromkreis die Messwerte – mit Grenzwert gleich daneben.",d:["Schutzleiter/Niederohm, Isolation, RCD, Schleifenimpedanz","Mängel direkt mit Foto – hier die Außensteckdose an der Terrasse","Messgerät mit Kalibrierfrist ist vorbelegt","Am Ende das Protokoll als PDF"]},
    {k:"verteiler",kap:true,t:"Verteiler",x:"Jeder Verteiler hat seine eigene Seite – mit Legende, Reihen wie im Schrank und einem QR-Aufkleber.",d:["Einmal erfasst, in 15 Jahren noch da","Dieselben Stromkreise nutzt die Prüfung","Daraus entsteht der komplette Verteilerplan","Legende als PDF für die Schranktür"]},
    {k:"verteiler",v:"kunde",id:"demo-k6",ziel:'.list:has([data-act="vtAuf"])',t:"Verteiler beim Kunden",x:"Haus Kessler: Zählerschrank/HV im Technikraum, UV EG, UV Garage und UV OG/DG.",d:["Mit Stand und Anzahl der Stromkreise","UV OG/DG „in Arbeit“ – dort läuft der Dachausbau","Jeder Verteiler mit eigenem QR-Aufkleber","Antippen öffnet den Verteiler"]},
    {k:"verteiler",vor:()=>({v:"vt",g:"g-k_demo-k6",id:"dh-hv"}),tun:()=>tourLegAnsicht("liste"),ziel:".leg-gl",t:"Zählerschrank Kessler",x:"Stromkreise je RCD – im Schema Reihe.RCD.Automat.",d:["F 1.0 ist der RCD, F 1.0.1 sein erster Automat","Wärmepumpe (§ 14a), PV und KNX ohne RCD","Antippen ändert Bezeichnung, Absicherung, Pole"]},
    {k:"verteiler",vor:()=>({v:"vt",g:"g-k_demo-k6",id:"dh-hv"}),tun:()=>tourLegAnsicht("verteiler"),ziel:".leg-reihe",t:"Wie im Schrank",x:"Dieselben Stromkreise als Reihen – Breite in TE, mit Symbolen.",d:["12, 18 oder 24 TE je Reihe","Freie Plätze grün – antippen und belegen","Daraus entsteht die Legende als PDF für die Tür"]},
    {k:"verteiler",vor:()=>({v:"vt",g:"g-k_demo-k6",id:"dh-hv"}),tun:()=>tourLegAnsicht("liste"),ziel:".qr-karte",t:"QR-Aufkleber",x:"An jeden Verteiler kommt ein Irrgang-Aufkleber.",d:["Brother 24-mm-Band oder PDF-Bogen","Wir scannen – die App öffnet genau diesen Verteiler","Fremde sehen nur: betreut von Elektro Irrgang, mit Telefonnummer"]},
    {k:"verteiler",vor:()=>({v:"vt",g:"g-k_demo-k6",id:"dh-hv"}),ziel:"#qrBtn",t:"Scannen",x:"Oben rechts der Scanner – vor Ort die schnellste Abkürzung.",d:["Bekannter Aufkleber: Verteiler geht auf","Neuer Aufkleber: App fragt, an welchem Verteiler er klebt","Am Handy und iPad genauso – direkt am Schrank"]},
    {k:"verteiler",vor:()=>({v:"vt",g:"g-demo-s7",id:"n-v-nshv"}),tun:()=>tourLegAnsicht("liste"),ziel:".leg-gl",t:"NSHV im Werk",x:"Kunststoffwerk Nordhang: Abgänge der Niederspannungshauptverteilung.",d:["Gruppiert nach Verwaltung, Produktion, Außen","NH-Sicherungslasttrennschalter mit Leitung und Länge","Jeder Abgang führt zum nächsten Verteiler"]},
    {k:"vplan",kap:true,t:"Verteilerpläne – unser CAD",x:"Aus der Legende eines Verteilers entsteht der komplette Plansatz – wie mit hagercad, nur direkt in der App und ohne alles abzutippen.",d:["Deckblatt, Inhalt, Strangschema, Stromlaufpläne, Listen, Klemmenpläne","Tabelle wie Excel oder Zeichnung – oder beides nebeneinander","Mit Maus, Finger oder Stift","Als PDF in A3 für Schranktür und Ordner"]},
    {k:"vplan",v:"plaene",ziel:".pw-start, #app .narrow",t:"Pläne – eigene Programme",x:"Verteilerpläne, Gebäudepläne und KNX-Planung. Am PC öffnet jedes in einem eigenen Fenster – wie ein eigenes Programm neben der App. In der Vorführung bleibt es im selben Fenster.",d:["Verteilerpläne brauchen nichts Neues – sie entstehen aus jedem Verteiler der App","Gebäudepläne und KNX-Planung als eigene Programme daneben","Am Handy und iPad öffnen sie direkt in der App"]},
    {k:"vplan",prog:true,vor:()=>({v:"pw",k:"vt",s:"start"}),ziel:".vpo-seite, #app",t:"Das Programm Verteilerpläne",x:"Eigenes Fenster mit eigener Leiste: Neuer Plan, Start, Verteilerpläne, Kunden, Vorlagen, Anleitung – ganz unten „Zur App“.",d:["Neu: aus einer Vorlage, als leerer Verteiler oder aus einem HagerCAD-PDF","Zuletzt bearbeitet und Überblick: Pläne, Kunden, Stromkreise","Oben die Suche über alle Verteiler und Kunden"]},
    {k:"vplan",prog:true,vor:()=>({v:"pw",k:"vt",s:"plaene"}),ziel:".vpo-seite, #app",t:"Alle Verteilerpläne",x:"Jeder Verteiler der App ist automatisch ein Plan – nichts anlegen, nichts abtippen.",d:["Vorschau des Stromlaufplans auf jeder Karte","Sortieren nach zuletzt, Name oder Kunde – als Kacheln oder Liste","„in Arbeit“ oder „abgeschlossen“"]},
    {k:"vplan",prog:true,vor:()=>({v:"pw",k:"vt",s:"vorlagen"}),ziel:".vpo-seite, #app",t:"Vorlagen",x:"Fertige Legenden: Wohnung, Einfamilienhaus, Werkstatt, Steuerungen wie Außenbeleuchtung.",d:["Kunde und Bezeichnung wählen – fertig","Kennzeichen vergibt das Programm nach unserem Schema","Absicherung, Querschnitt und RCD-Typ immer ans Projekt anpassen"]},
    {k:"vplan",prog:true,vor:()=>({v:"pw",k:"vt",s:"anleitung"}),ziel:".vpo-seite, #app",t:"Anleitung",x:"Die Bedienung steht im Programm selbst – Kapitel für Kapitel.",d:["Neuer Plan, Arbeitsfläche, Abgänge, Zeichnen","Steuerungen und Klemmen, HagerCAD-PDF, Prüfen und Drucken","Alle Tastenkürzel"]},
    {k:"vplan",prog:true,vor:tourVpK(3),tun:()=>tourVpAns("plan"),ziel:".vpw-reg, .vpo-reg, .vpw-band, #app",t:"Die Arbeitsfläche",x:"Aufgebaut wie Office: oben die Register Datei, Start, Einfügen, Plan, Ansicht und Hilfe, darunter die Befehle des Registers.",d:["Links die Werkzeuge: Auswahl, Stift, Text, Linien, Radierer","In der Mitte das Blatt in A3, rechts die Eigenschaften des gewählten Abgangs","Unten alle Blätter als Reiter, ganz unten Zoom, Raster und Schwarz-Weiß","Oben rechts die Suche nach Befehlen und Blättern (Strg + K)"]},
    {k:"vplan",prog:true,vor:tourVpK(0),tun:()=>tourVpAns("plan"),ziel:".vp-rumpf, #app",t:"Deckblatt",x:"Zählerschrank / HV bei Familie Kessler – Kunde, Anlage, Plannummer und Index kommen aus den Planangaben.",d:["Schriftfeld im Irrgang-Stil auf jedem Blatt","Bei jeder Änderung den Index hochzählen – mit Datum und Namen","Unten die Reiter: alle Blätter des Plansatzes"]},
    {k:"vplan",prog:true,vor:tourVpK(1),ziel:".vp-rumpf, #app",t:"Inhaltsverzeichnis",x:"Alle Blätter mit Nummer und Inhalt – pflegt sich selbst.",d:["Kommt ein Stromkreis dazu, wächst der Plansatz mit","Nichts mehr von Hand nummerieren","Blattnummern passen sich automatisch an"]},
    {k:"vplan",prog:true,vor:tourVpK(0),tun:()=>tourVpBlatt("Strangschema"),ziel:".vp-rumpf, #app",t:"Strangschema",x:"Woher kommt der Strom? Vom Hausanschluss über den Zählerschrank bis zum letzten Unterverteiler.",d:["HAK → Zählerschrank/HV → UV EG, UV Garage, UV OG/DG","Je Verteiler die Einspeisung: Vorsicherung, Leitung, Länge","Ergibt sich aus den Angaben – nichts zeichnen"]},
    {k:"vplan",prog:true,vor:tourVpK(0),tun:()=>tourVpBlatt("RCD -F1.0"),ziel:".vp-rumpf, #app",t:"Hauptstromlaufplan",x:"Je RCD-Gruppe ein Blatt – mit Symbolen, Betriebsmittelkennzeichen und Querverweisen wie im Normplan.",d:["-F1.0 ist der RCD, -F1.0.1 sein erster Automat","Abgang anklicken: rechts Ort, Leitung und Länge – daraus Adern, Reserveadern und Spannungsfall","Kabel -W… und Klemmleiste -X… sind vorbelegt","Mit Umschalt mehrere Abgänge auf einmal ändern"]},
    {k:"vplan",prog:true,vor:tourVpK(0),tun:()=>tourVpBlatt("Aktorbelegung"),ziel:".vp-rumpf, #app",t:"KNX-Aktor im Plan",x:"Automat → Aktorkanal → Reihenklemme → Leitung – so, wie wir im Schrank verdrahten.",d:["Schaltaktor -D01: Kanäle A bis E belegt, der Rest steht als Reserve da","Im Stromlaufplan sitzt der Kanal zwischen Automat und Klemme","Meist auf eine WAGO-Reihenklemme, von dort NYM auf den Abgang","Die Belegung geht danach in die ETS"]},
    {k:"vplan",prog:true,vor:tourVpK(0),tun:()=>tourVpBlatt("Betriebsmittelliste"),ziel:".vp-rumpf, #app",t:"Betriebsmittelliste",x:"Alle Geräte im Verteiler mit Kennzeichen und Bezeichnung – Blatt für Blatt fortgeschrieben.",d:["Grundlage für die Bestellung beim Großhandel (EGU, Sonepar)","Geräte kommen aus dem Katalog – Hager, Schneider und Co.","Mengen und Typen auf einen Blick"]},
    {k:"vplan",prog:true,vor:tourVpK(0),tun:()=>tourVpBlatt("Klemmenplan"),ziel:".vp-rumpf, #app",t:"Klemmenplan",x:"Klemmleisten je RCD-Gruppe: -X1, -X2 …, fortlaufend nummeriert mit L, N, PE und Reserven.",d:["Steuerungen (Außenbeleuchtung, Stromstoß, Zeitschaltuhr mit Schütz): Klemmen, Brücken und Drähte rechnet das Programm selbst","Dazu Verdrahtungsliste und Klemmen-Stückliste","Beschriftung passt zum WAGO-Drucker"]},
    {k:"vplan",prog:true,vor:tourVpK(3),tun:()=>tourVpAns("tabelle"),ziel:".vp-rumpf, #app",t:"Tabelle wie Excel",x:"Alle Abgänge in einer Tabelle – für die schnelle Aufnahme vor Ort oder im Büro.",d:["Tab und Enter wie in Excel, nach unten ziehen füllt aus (F1, F2, F3 …)","Aus Excel kopieren und hier einfügen","Automaten aus dem Katalog – die zuletzt benutzten stehen oben","Spalten per Ziehen umsortieren"]},
    {k:"vplan",prog:true,vor:tourVpK(3),tun:()=>tourVpAns("beides"),ziel:".vp-rumpf, #app",t:"Tabelle und Plan zusammen",x:"Links tippen, rechts steht es sofort im Stromlaufplan.",d:["Markierte Zeile = markierter Abgang im Plan","Mehrere Zeilen auf einmal ändern","Rückgängig mit Strg + Z"]},
    {k:"vplan",prog:true,vor:tourVpK(3),tun:()=>tourVpAns("plan"),ziel:".vpw-band, .vpo-band, #app",t:"Prüfen",x:"„Prüfen“ listet Warnungen und Hinweise – antippen springt direkt zur Stelle.",d:["Ein automatischer Plan ist so gut wie die Legende dahinter","Komplizierte Pläne vor der Ausgabe von einem Zweiten gegenprüfen lassen","Werkzeuge links: Stift, Textmarker, Text, Linie, Pfeil, Symbol – wird mitgedruckt","Am Stiftmonitor zeichnet der Stift, der Finger verschiebt"]},
    {k:"vplan",prog:true,vor:tourVpK(3),ziel:".vpw-kopf, .vpo-kopf, #app",t:"Drucken und PDF",x:"Der ganze Plansatz als PDF in A3 quer – schwarz-weiß oder farbig (Strg + P).",d:["Planangaben: Plannummer, Index, Anlage, Ort, Einspeisung, Angebot und Bestellung","Schwarz-weiß für den Ordner, farbig für die Übergabe","Jeder Monteur sieht den Plan am Handy – ohne hagercad"]},
    {k:"vplan",prog:true,vor:()=>({v:"vplan",g:"g-demo-s7",id:"n-v-nshv",b:0,zur:{v:"vt",g:"g-demo-s7",id:"n-v-nshv"}}),tun:()=>{ tourVpAns("plan"); tourVpBlatt("Strangschema"); },ziel:".vp-rumpf, #app",t:"Industrie: NSHV",x:"Kunststoffwerk Nordhang: Trafo → NSHV → Unterverteiler je Halle und Etage → Steuerschrank der Maschine.",d:["Abgänge mit NH-Sicherungslasttrennschaltern","Jeder Abgang, der einen Verteiler speist, erscheint im Strangschema","Derselbe Plan wie im Haus – nur größer"]},
    {k:"knx",kap:true,t:"KNX",x:"KNX-Projekte im selben Gebäude wie Verteiler und Prüfung.",d:["Geräte bei der Begehung zählen","Topologie mit Linien, Kopplern und Netzteilen","Adressen vergeben und zu zweit programmieren","MDT und Schneider, im Altbestand viel Merten"]},
    {k:"knx",vor:()=>({v:"kx",g:"g-k_demo-k6",tab:"ueb"}),ziel:"#app .narrow, #res, #app",t:"KNX-Projekt Kessler",x:"Über 90 Geräte in allen Räumen – KG bis OG fertig, das DG wird gerade ausgebaut.",d:["Programmiert, eingebaut, geprüft – je Gerät abgehakt","Ein Raumthermostat ist als defekt gemeldet","Räume sind dieselben wie im E-Check","Fortschritt je Raum auf einen Blick"]},
    {k:"knx",vor:()=>({v:"kx",g:"g-k_demo-k6",tab:"topo"}),ziel:"#app .narrow, #res, #app",t:"Topologie",x:"Linie 1.1 für KG, EG und Garage, Linie 1.2 für OG und DG.",d:["Linienkoppler und Spannungsversorgung je Linie","Busstrom gegen das Netzteil gerechnet","Warnung, wenn eine Linie zu voll wird","Max. 64 Geräte je Liniensegment im Blick"]},
    {k:"knx",vor:()=>({v:"kx",g:"g-k_demo-k6",tab:"geraete"}),ziel:"#app .narrow, #res, #app",t:"Geräte und Adressen",x:"Raum für Raum, im Raum nach Geräteart – daraus die physikalische Adresse.",d:["MDT- und Schneider-Produkte aus dem Katalog","Physikalische Adresse je Linie: 1.1.x, 1.2.x","Etiketten für den Brother-Drucker (6-mm-Band)","Programmieren zu zweit: einer am Laptop mit der ETS, einer im Raum"]},
    {k:"netzwerk",v:"netzwerk",ziel:"#res, #app .narrow",t:"Netzwerkprüfung",x:"Datenverkabelung qualifizieren – Schrank, Patchfeld, Dosen.",d:["Messung z. B. mit dem SignalTEK NT","Ergebnis je Link mit Länge und Klasse","Verdrahtung und PoE je Dose"]},
    {k:"netzwerk",v:"ec",id:"demo-ec-netz",tab:"infra",ziel:"#app .narrow, #res",t:"Infrastruktur",x:"Serverschrank im Technikraum, Mini-Verteiler im DG und alle Dosen im Haus Kessler.",d:["Jede Dose mit Raum und Port","Fehler sofort sichtbar – z. B. Schlafzimmer und Terrasse","Beschriftung für den Etikettendrucker","Dasselbe Haus Kessler wie im E-Check und KNX"]},
    {k:"netzwerk",v:"geraete",ziel:"#res, #app .narrow",t:"Geräteprüfung",x:"Ortsveränderliche Geräte mit Schutzklasse, Messwerten und Frist.",d:["Prüfung nach DIN VDE 0701-0702","Schutzleiter, Isolation, Ersatzableitstrom","Mit Frist und E-CHECK-Plakette"]},
    {k:"ipad",kap:true,t:"Am iPad",x:"Vor Ort an der Anlage: messen, nachsehen, programmieren – groß genug für Pläne.",d:["Quer gehalten wie ein Laptop","Mit dem Stift zeichnen und markieren","Schrankansicht und Pläne in voller Größe"]},
    {k:"ipad",v:"ec",id:"demo-ec-anl",tab:"messen",ziel:"#app .narrow, #res",t:"Messen am iPad",x:"E-Check Haus Kessler: je Stromkreis die Messwerte, Grenzwert gleich daneben.",d:["Mängel mit Foto direkt am Messpunkt","Das Protokoll entsteht am Ende von selbst"]},
    {k:"ipad",vor:()=>({v:"vt",g:"g-k_demo-k6",id:"dh-hv"}),tun:()=>tourLegAnsicht("verteiler"),ziel:".leg-reihe, #app .narrow",t:"Schrankansicht",x:"Der Zählerschrank so, wie er vor einem hängt – Reihe für Reihe.",d:["Freie Plätze antippen und belegen","QR-Aufkleber scannen öffnet genau diesen Verteiler"]},
    {k:"ipad",vor:()=>({v:"kx",g:"g-k_demo-k6",tab:"geraete"}),ziel:"#app .narrow, #res, #app",t:"KNX programmieren",x:"Zu zweit: einer am Laptop mit der ETS, einer mit dem iPad im Raum.",d:["Gerät antippen, Programmiertaste drücken – die ETS-Seite sieht es sofort","Programmiert, eingebaut, geprüft – Raum für Raum abgehakt"]},
    {k:"ipad",v:"netzwerk",ziel:"#res, #app .narrow",t:"Netzwerk vor Ort",x:"Dose für Dose messen – mit Länge, Verdrahtung und PoE.",d:["Fehler sofort sichtbar","Beschriftung für den Etikettendrucker"]},
    {k:"netzwerk",kap:true,t:"Das war’s",x:"Fragen? Alles, was hier gezeigt wurde, funktioniert am Handy, iPad und PC – mit demselben Firmenkonto.",d:["Ideen und Wünsche: Einstellungen › Wünsche und Feedback"]}]};


/* ===== Vorstellung im Betrieb am 05.01.2027 (Max 18.12.2026) =====
   Eigener Kurs, ganz oben in der Auswahl: Übersicht nur kurz, ein paar Grundeinstellungen, Schwerpunkt Verteiler und EVSE.
   Alles andere (Baustelle, Aufträge, Pläne-Programm, KNX …) kommt später – steht nur im Ausblick.
   Die Schritte werden aus den Kapiteln oben übernommen (gleicher Titel), damit Texte nur an einer Stelle gepflegt werden. */
(function(){
  const nimm=(app,k,t)=>{ const s=(TOURS[app]||[]).find(x=>x.k===k&&x.t===t); if(!s){ console.warn("Vorstellung: Schritt fehlt",app,k,t); return null; } return s; };
  const kap=(neuK,app,k,titel,extra)=>titel.map(t=>{ const s=nimm(app,k,t); return s?{...s,...(extra&&extra[t]||{}),k:neuK}:null; }).filter(Boolean);
  const dazu=(app,L)=>{ TOURS[app].push(...L); }, VT_K={v:"vt",g:"g-k_demo-k6",id:"dh-hv"};
  dazu("uebersicht",[
    {k:"v-start",v:"start",kap:true,t:"Heute",x:"Heute die Grundlagen: wie die Apps aufgebaut sind, wie ihr euch einrichtet – und vor allem Verteiler und Wallbox-Prüfung.",
      d:["Übersicht – kurz, damit sich jeder zurechtfindet","Anmelden und Grundeinstellungen","Verteiler: anlegen, Legende, QR-Aufkleber","EVSE: die Wallbox-Prüfung bis zum fertigen Protokoll","Was danach noch kommt"]},
    ...kap("v-start","uebersicht","einstieg",["Die Irrgang-Apps","Ein Speicher für alles","Die Bereiche","Die Startseite","Prüfungen und Fristen"]),
    ...kap("v-start","uebersicht","privat",["Privatkunde","Alles zum Haus"]),
    {k:"v-konto",v:"start",kap:true,t:"Einrichten",x:"Einmal pro Gerät – danach ist die App wie jede andere auf dem Home-Bildschirm.",
      d:["iPhone/iPad: in Safari webapp.elektro-irrgang.de öffnen → Teilen → „Zum Home-Bildschirm“","Mit dem eigenen Microsoft-Firmenkonto anmelden","Steht oben „Du bist abgemeldet“: weiterarbeiten geht, später neu anmelden","Die anderen Apps (EVSE, Gebäudetechnik …) genauso hinzufügen"]},
    ...kap("v-konto","uebersicht","konto",["Konto und Einstellungen","Mein Profil","Einstellungen"])]);
  dazu("echeck",[
    ...kap("v-verteiler","echeck","verteiler",["Verteiler","Verteiler beim Kunden"]),
    {k:"v-verteiler",v:"kunde",id:"demo-k6",ziel:'[data-act="vtNeu"]',t:"Neuer Verteiler",x:"Beim Kunden unter „Verteiler“ aufs Plus – Bezeichnung wählen, fertig angelegt.",d:["HV, UV EG, UV Garage … per Antippen","Bei mehreren Standorten: wo hängt er?","Danach Reihe für Reihe bestücken"]},
    {k:"v-verteiler",v:"kunde",id:"demo-k6",tun:()=>tourKlick('[data-act="vtImp"]'),auf:true,ziel:"#dlg .dlg, #dlg",t:"Liste einfügen",x:"Der schnelle Weg: die Liste so eingeben, wie wir sie auf Papier schreiben.",d:["Abtippen oder einfach diktieren","„FI 1“, „F1 B16 Küche“, „Herd dreipolig“, „Reserve“","Die App macht daraus Reihen, RCDs und Stromkreise – vorher prüfen","Neuer Verteiler oder an einen vorhandenen anhängen"]},
    /* Der Verteiler hat seit Dezember eigene Reiter (Übersicht, Verteiler, Stromkreise, Material, Abschluss) – darum hier eigene Schritte */
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"info"}),ziel:".vu-kopf",t:"Ein Verteiler",x:"UV im Haus Kessler – hier landet man auch, wenn man den QR-Aufkleber scannt.",d:["Wem gehört die Anlage – Anrufen, Route und Kunde mit einem Tipp","Prüfstand: läuft, aktuell, bald fällig oder überfällig","Was drinsteckt: Stromkreise, RCDs, Reserve, Teilungseinheiten","Links die Reiter: Verteiler, Stromkreise, Material, Abschluss"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"uv"}),ziel:".zs-karte, #app .narrow",t:"Das Gehäuse",x:"Unter „Verteiler“ der Schrank selbst – Hersteller, Reihen und Maße aus dem Katalog.",d:["Hier ein Hager volta, 3-reihig, Unterputz, 36 TE","Die Geräte stehen im Schrankbild an ihrem Platz","Jedes Gerät antippen und rechts bearbeiten"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"sk"}),ziel:".leg-ws-l, #app .narrow",t:"Stromkreise",x:"Die Legende: jeder Stromkreis unter seinem RCD – mit Bezeichnung, Absicherung und Platz.",d:["F 1.0 ist der RCD, F 1.0.1 sein erster Automat","Ansicht nach Reihen, nach FI oder wie im Verteiler","Rechts die Übersicht: welche Geräte wie oft","Antippen ändert Bezeichnung, Absicherung, Pole"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"mat"}),ziel:"#app .narrow, .vm-kopf",t:"Material",x:"Aus dem Verteiler ergibt sich die Stückliste – Automaten, RCDs, Klemmen.",d:["Artikel aus unserer Materialliste zuordnen","„Liste teilen“ – z. B. fürs Bestellen beim Großhandel","Nichts doppelt abzählen"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"ab"}),ziel:".qr-karte",t:"QR-Aufkleber",x:"An jeden Verteiler kommt ein Irrgang-Aufkleber mit Anlagen-Nummer.",d:["Vom Bogen aufkleben und scannen – oder direkt drucken","Wir scannen: die App öffnet genau diesen Verteiler","Fremde sehen nur Kontakt und Störungshilfe"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"info"}),t:"Scannen",x:"Am Handy und iPad oben rechts der Scanner – vor Ort die schnellste Abkürzung.",d:["Bekannter Aufkleber: der Verteiler geht mit der Übersicht auf","Neuer Aufkleber: die App fragt, an welchem Verteiler er klebt","Kein Suchen nach Kunde und Adresse mehr"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"ab"}),ziel:".leg-eti-k",t:"Beschriftung",x:"Die Beschriftungsstreifen kommen direkt aus den Stromkreisen.",d:["Für den Brother P-touch – je Reihe ein Streifen","Jedes Feld so breit wie das Gerät darunter","Nichts mehr von Hand abtippen"]},
    {k:"v-verteiler",vor:()=>({...VT_K,tab:"ab"}),ziel:".leg-ab-k",t:"Abschließen und PDF",x:"Zum Schluss „Abschließen“: die Legende kommt als PDF beim Kunden in die Bibliothek.",d:["Voraussetzung: Stromkreise eingetragen, QR-Aufkleber zugeordnet","Mit E-CHECK-Plakette und nächstem Prüftermin","Danach gegen versehentliches Ändern gesperrt – wieder öffnen geht jederzeit","Aus denselben Daten entsteht später der Verteilerplan"]}]);
  dazu("evse",[
    ...kap("v-evse","evse","evse",["EVSE – Wallbox-Prüfung","Die Bereiche","Prüfungen","Wallbox Kessler","Messen","Ladepark Nordhang","Neue Prüfung","Fällige Prüfungen","Wallbox-Katalog","Protokolle"]),
    {k:"v-ende",kap:true,t:"Was noch kommt",x:"Vieles ist schon gebaut, kommt aber erst Schritt für Schritt dazu – nicht alles auf einmal.",d:["Baustelle: Übergaben, Material, Notizen","Aufträge und Kalender","Verteilerpläne als kompletter Plansatz (wie hagercad)","E-Check, Netzwerk und KNX in Gebäudetechnik","Betriebshandbuch und Elio, unser Assistent"]},
    {k:"v-ende",kap:true,t:"Und jetzt?",x:"Ausprobieren – und sagen, was fehlt oder stört.",d:["Heute: Apps installieren und einmal anmelden","Bei der nächsten Wallbox-Prüfung EVSE benutzen","Beim nächsten Verteiler die Legende in der App machen","Ideen und Fehler: Einstellungen › „Wünsche und Feedback“"]}]);
  /* ===== Neu (Max 18.12.2026): iPhone zuerst, dann iPad, Desktop als eigener Block für die Chef-/Büroseite am Ende =====
     Handy-Kapitel laufen im iPhone-Rahmen der Tafel, die Erklärkarte steht daneben. Netzwerk, CAD-Programme und KNX bleiben draußen. */
  const zu=()=>{ try{ if(typeof closeOverlays==="function") closeOverlays(); }catch(e){} };
  const wisch=()=>{ const d=document.getElementById("dlg"); if(!d||d.hidden) return; d.style.transition="transform .45s cubic-bezier(.2,.8,.2,1)"; d.style.setProperty("transform","translate3d(0,35%,0)","important");
    setTimeout(()=>{ d.style.setProperty("transform","translate3d(0,110%,0)","important"); setTimeout(()=>{ d.style.removeProperty("transform"); d.style.removeProperty("transition"); zu(); },420); },650); };
  const thema=t=>{ try{ const b=document.querySelector(`[data-act="setTheme"][data-v="${t}"]`); if(b) b.click(); else { localStorage.setItem("evse_theme",t); if(typeof applyTheme==="function") applyTheme(); } }catch(e){} };
  const elioFrag=f=>()=>{ try{ if(window.__elioVf) window.__elioVf(f); }catch(e){} };
  dazu("uebersicht",[
    {k:"vi-start",kap:true,t:"Heute",x:"Die Apps so, wie ihr sie jeden Tag benutzt – am iPhone. Danach kurz am iPad und am PC fürs Büro.",
      d:["Übersicht und Bedienung am iPhone","Einstellungen und Elio","EVSE: Wallbox prüfen","Gebäudetechnik: Verteiler und QR-Aufkleber","Kurz am iPad und am PC"]},
    {k:"vi-start",kap:true,t:"Einrichten",x:"Einmal pro iPhone – danach ist es eine App wie jede andere auf dem Home-Bildschirm.",
      d:["In Safari webapp.elektro-irrgang.de öffnen → Teilen → „Zum Home-Bildschirm“","Mit dem eigenen Microsoft-Firmenkonto anmelden","Steht oben „Du bist abgemeldet“: weiterarbeiten geht, später neu anmelden","EVSE und Gebäudetechnik genauso hinzufügen"]},
    {k:"vi-start",v:"start",ziel:"#app .narrow",t:"Die Startseite",x:"Was heute ansteht – der nächste Termin, die Pinnwand und was dich betrifft.",d:["Termin mit Anruf- und Route-Knopf","„Für dich“: deine Aufträge, offene Vorgänge, fällige Prüfungen","Der Stift oben passt die Karten an"]},
    {k:"vi-start",v:"start",ziel:"nav.navbar",t:"Das Dock",x:"Unten die Bereiche – mit dem Daumen erreichbar.",d:["Start, Aufträge, Kontakte, Bibliothek, Produkte","Pille gedrückt halten und zur Seite ziehen wechselt den Bereich"]},
    {k:"vi-start",v:"kunden",ziel:"#app .narrow",t:"Kontakte",x:"Alle Kunden und wichtige Nummern in einer Liste – nach Buchstaben sortiert.",d:["Suche oben – Name, Ort oder Kundennummer","Auch Nummern wie EDV oder Hersteller-Support, mit Anruf-Knopf","Plus unten: neuer Kunde oder neuer Kontakt"]},
    {k:"vi-start",v:"kunde",id:"demo-k6",ziel:"#app .narrow",t:"Ein Kunde",x:"Familie Kessler – alles zum Kunden auf einer Seite, wie in den Apple-Kontakten.",d:["Oben anrufen, Mail, Route","Verteiler, Anlagen, Dokumente – jeweils als Blatt","Ganz unten Notiz und Verlauf"]},
    {k:"vi-start",v:"auftraege",ziel:"#app .narrow",t:"Aufträge",x:"Nach Tagen sortiert – was wann bei wem ansteht.",d:["Alle · Meine · Notdienst","Antippen öffnet den Auftrag als Blatt","Termin, Material und Notizen hängen am Auftrag"]},
    {k:"vi-start",v:"start",ziel:"#scBtn, #qrBtn",t:"Scanner",x:"Oben: QR-Aufkleber am Verteiler oder an der Wallbox scannen.",d:["Die App öffnet genau diesen Verteiler","Neuer Aufkleber: die App fragt, wo er klebt"]},

    {k:"vi-blatt",kap:true,t:"So funktionieren Blätter",x:"Am iPhone geht fast alles als Blatt von unten auf – und wird immer gleich bedient.",d:["Links oben das X: verwerfen","Rechts oben der Haken: übernehmen","Pfeile: im Blatt weiter und zurück","Nach unten wischen: zu"]},
    {k:"vi-blatt",v:"start",tun:()=>{ zu(); /* ohne Tastatur: das Feld nicht von selbst fokussieren */ const f=HTMLElement.prototype.focus; HTMLElement.prototype.focus=function(){}; try{ if(typeof kalDialog==="function") kalDialog(); }catch(e){} setTimeout(()=>{ HTMLElement.prototype.focus=f; },1500); },ziel:"#dlg .bl-kopf",t:"Ein Blatt",x:"Hier ein neuer Termin. Oben bleibt der Kopf stehen, darunter scrollt nur der Inhalt.",d:["Der graue Griff zeigt: man kann es ziehen","Der Titel sagt, worum es geht","Die Seite dahinter bleibt, wo sie war"]},
    {k:"vi-blatt",ziel:"#dlg .bl-x",t:"X – verwerfen",x:"Links oben schließt das Blatt, ohne etwas zu speichern.",d:["Genauso: nach unten wischen","Nichts wird angelegt"]},
    {k:"vi-blatt",auf:true,ziel:"#dlg .bl-ok",t:"Haken – übernehmen",x:"Rechts oben speichert. Grau heißt: es fehlt noch etwas.",d:["Wird rot, sobald alles Nötige drin ist","Ein Tippen – fertig"]},
    {k:"vi-blatt",v:"produkte",tun:()=>{ zu(); setTimeout(()=>{ if(typeof pdBlattStart==="function") pdBlattStart(); },900); },ziel:"#dlg",t:"Seiten im Blatt",x:"Manche Blätter haben Seiten – hier die Produkte. Antippen schiebt die nächste Seite von rechts herein.",d:["Sortiment → Gruppe → Produkt","Alles bleibt im selben Blatt"]},
    {k:"vi-blatt",tun:()=>{ setTimeout(()=>{ const B=[...document.querySelectorAll('#dlg [data-act="pdBlSort"]')], n=x=>parseInt(((x.querySelector("small")||{}).textContent||"0").replace(/\D/g,""))||0, b=B.sort((x,y)=>n(y)-n(x))[0]; if(b) b.click(); },200); },ziel:"#dlg .bl-kopf",t:"Zurück-Pfeil",x:"Eine Seite weiter wird aus dem X links ein Pfeil – er geht genau eine Seite zurück.",d:["Wie in den Apple-Einstellungen","Ganz schließen: nach unten wischen"]},
    {k:"vi-blatt",tun:()=>setTimeout(wisch,500),t:"Nach unten wischen",x:"Mit dem Finger am Kopf nach unten ziehen – das Blatt geht zu.",d:["Ein kurzer Schwung reicht","Wie überall am iPhone"]},

    {k:"vi-einst",v:"mehr",tun:zu,ziel:".konto-s, #app .narrow",t:"Einstellungen",x:"Oben rechts aufs Profilbild – dann Einstellungen. In allen vier Apps gleich.",d:["Suche ganz oben","Darstellung und Textgröße","Dieses Gerät: Mitteilungen, Speicher, Haptik"]},
    {k:"vi-einst",v:"mehr",tun:()=>{ zu(); setTimeout(()=>tourKlick('[data-act="theme"]'),200); },ziel:"#dlg",t:"Hell oder Dunkel",x:"Unter „Darstellung“: Hell, Dunkel oder wie das iPhone.",d:["„Wie System“ folgt dem iPhone – tagsüber hell, abends dunkel","Gilt für alle Apps auf diesem Gerät"]},
    {k:"vi-einst",v:"mehr",tun:()=>thema("dark"),auf:true,ziel:"#dlg",t:"Dunkel",x:"Sofort umgestellt – angenehm im dunklen Keller oder abends.",d:["Zurück jederzeit hier"]},
    {k:"vi-einst",v:"mehr",tun:()=>{ thema("auto"); zu(); setTimeout(()=>tourKlick('[data-act="einTextDlg"]'),250); },auf:true,ziel:"#dlg",t:"Textgröße",x:"Text größer oder kleiner – die Vorschau zeigt es sofort.",d:["Regler ziehen – er rastet Stufe für Stufe ein","Oder das kleine bzw. große A antippen","Gilt für alle Apps auf diesem Gerät"]},
    {k:"vi-einst",v:"mehr",tun:zu,ziel:'[data-act="haptikUm"]',t:"Haptisches Feedback",x:"Das iPhone tickt leicht beim Bestätigen, Umschalten und Löschen.",d:["Wer es nicht mag: hier ausschalten","Gilt nur für dieses Gerät"]},

    {k:"vi-elio",kap:true,t:"Elio – unser Assistent",x:"Elio beantwortet Fragen aus unserem Betriebshandbuch und hilft beim Aufnehmen – eine Sonderfunktion.",d:["Noch nicht bei allen freigeschaltet – braucht einen eigenen Zugang","Was fehlt oder falsch ist: als Wunsch melden","Antworten immer mit Verstand prüfen"]},
    {k:"vi-elio",v:"start",tun:zu,ziel:".elio-fab",t:"Elio öffnen",x:"Der rote Stern unten rechts – in jeder App.",d:["Tippen öffnet den Chat","Fragen schreiben oder sprechen, Fotos anhängen"]},
    {k:"vi-elio",v:"start",tun:elioFrag("Wie lege ich einen neuen Verteiler an?"),ziel:"#elio-root",t:"Einfach fragen",x:"Wie einen Kollegen – Elio antwortet kurz und praxisnah.",d:["Mit Quellen aus dem Betriebshandbuch","Fragen zur App, zu Abläufen, zum Material"]},
    {k:"vi-elio",v:"start",tun:elioFrag("Was muss ich bei der Wallbox-Prüfung alles messen?"),ziel:"#elio-root",t:"Auch fachlich",x:"Elio kennt unsere Abläufe – zum Beispiel die Wallbox-Prüfung.",d:["Bei Sicherheits- und Normfragen: im Zweifel den Meister fragen","Elio ersetzt kein Nachdenken"]},
    {k:"vi-elio",v:"start",tun:()=>{ try{ if(window.__elioVfZu) window.__elioVfZu(); }catch(e){} },t:"Elio zu",x:"Nach unten wischen oder das X – der Chat bleibt gespeichert.",d:["Alte Chats findet man in Elio wieder"]}]);
  dazu("evse",[
    {k:"vi-evse",kap:true,t:"Wallbox-Prüfung am iPhone",x:"EVSE führt Schritt für Schritt durch die Prüfung – am Ende ein fertiges Protokoll als PDF.",d:["Erstprüfung und Wiederholungsprüfung","Messwerte mit Sollwert: grün in Ordnung, rot Mangel","Fertige Protokolle gehen an info@ zur Rechnung"]},
    {k:"vi-evse",v:"start",ziel:".ev-leiste, #app .narrow",t:"Start",x:"Oben auf einen Blick: was überfällig ist, was bald fällig wird, was in Arbeit ist.",d:["Weitermachen: die letzte offene Prüfung","Zuletzt bearbeitet darunter"]},
    {k:"vi-evse",v:"pruefungen",tun:()=>{ zu(); if(typeof oeffne==="function") oeffne("demo-p1"); setTimeout(()=>scrollTo(0,0),300); },t:"Eine Prüfung",x:"Ladepark Nordhang – Auftrag, Kunde, Prüfer und Messgerät stehen oben.",d:["Abschnitte als graue Gruppen","Auswahl per Menü, kein Tippen nötig"]},
    {k:"vi-evse",v:"pruefungen",tun:()=>{ zu(); if(typeof oeffne==="function"){ oeffne("demo-p1"); go({v:"saeule",si:0}); } },ziel:".ev-lpu, #app .narrow",t:"Die Ladestation",x:"Alle Abschnitte auf einer Seite – der Punkt zeigt den Stand.",d:["Grün erledigt, rot Mangel, grau offen","„Weiter mit …“ führt zum nächsten offenen Abschnitt"]},
    {k:"vi-evse",tun:()=>setTimeout(()=>tourKlick('.ev-lpu [data-act="evLpAuf"]'),200),ziel:"#dlg",t:"Ein Abschnitt im Blatt",x:"Antippen öffnet den Abschnitt als Blatt – Werte eintragen, fertig.",d:["Oben rechts der Pfeil: weiter zum nächsten Abschnitt","Beim letzten wird daraus der Haken"]},
    {k:"vi-evse",tun:()=>setTimeout(()=>tourKlick("#dlg .bl-rechts"),200),auf:true,ziel:"#dlg .bl-kopf",t:"Weiter im Blatt",x:"Der nächste Abschnitt schiebt sich herein – links oben geht es zurück.",d:["Strikt der Reihe nach – nichts wird vergessen","Ganz schließen: nach unten wischen"]},
    {k:"vi-evse",v:"pruefungen",tun:()=>{ zu(); if(typeof oeffne==="function") oeffne("demo-p6"); setTimeout(()=>scrollTo(0,0),300); },t:"Fertiges Protokoll",x:"Wallbox Kessler – fertig, mit Unterschrift des Kunden.",d:["Unterschrift direkt auf dem iPhone, quer gedreht","PDF geht automatisch an info@"]},
    {k:"vi-evse",v:"pruefungen",tun:zu,ziel:"#fab",t:"Neue Prüfung",x:"Plus unten: Kunde, Standort, Wallbox wählen – los geht’s.",d:["Wiederholungsprüfung: alte Prüfung lange drücken","Werte der letzten Prüfung als Vergleich"]}]);
  const VTI={v:"vt",g:"g-k_demo-k6",id:"dh-hv"};
  dazu("echeck",[
    {k:"vi-vt",kap:true,t:"Gebäudetechnik – Installation",x:"Heute nur die Installation: Verteiler aufnehmen, Legende, QR-Aufkleber.",d:["Verteiler anlegen und bestücken","Legende und Beschriftungsstreifen","QR-Aufkleber: scannen statt suchen","Netzwerk und Pläne kommen später"]},
    {k:"vi-vt",v:"anlagen",tun:zu,ziel:"#app .narrow",t:"Installation",x:"Hier die Kunden mit ihren Verteilern – zuletzt bearbeitet oben.",d:["Suchen nach Kunde, Ort oder Verteiler","Plus unten: neuer Verteiler – auch mit Elio aus einem Foto der Legende"]},
    {k:"vi-vt",v:"anlagen",tun:()=>{ zu(); setTimeout(()=>{ if(typeof awNeuStart==="function") awNeuStart("kunden","demo-k6"); },300); },ziel:"#dlg",t:"Neuer Verteiler",x:"Der Assistent fragt eins nach dem anderen – Art, Name, Raum. Antippen, es geht sofort weiter.",d:["Neu bauen oder bestehenden Verteiler aufnehmen","Am Ende steht er fertig beim Kunden"]},
    {k:"vi-vt",auf:true,ziel:'#dlg .aw-hero, #dlg [data-act="veStart"], #dlg',t:"Mit Elio aus Fotos",x:"Bestehenden Verteiler aufnehmen: Fotos vom Schrank, vom Typenschild und von der alten Legende – Elio legt alles an.",d:["Elio liest Geräte und Stromkreise aus den Fotos","Fragt nach, wenn etwas unklar ist","Sonderfunktion – braucht einen eigenen Zugang"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"info"}),tun:zu,ziel:".vu-kopf, #app .narrow",t:"Ein Verteiler",x:"Der Zählerschrank im Haus Kessler – hier landet man auch nach dem Scannen.",d:["Wem gehört die Anlage – anrufen, Route, Kunde","Prüfstand und was drinsteckt","Oben die Reiter: Verteiler, Stromkreise, Material, Abschluss"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"sk"}),ziel:"#app .narrow",t:"Stromkreise",x:"Die Legende: jeder Stromkreis unter seinem RCD – Bezeichnung, Absicherung, Platz.",d:["Antippen ändert Bezeichnung, Absicherung, Pole","Liste einfügen: abtippen oder diktieren","Oder Foto der alten Legende – Elio liest sie ein"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"uv"}),ziel:"#app .narrow",t:"Das Gehäuse",x:"Der Schrank selbst – die Geräte stehen an ihrem Platz.",d:["Hersteller, Reihen und Maße aus dem Katalog","Fotos vom Verteiler hängen hier mit dran"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"ab"}),ziel:".qr-karte, #app .narrow",t:"QR-Aufkleber",x:"An jeden Verteiler kommt ein Irrgang-Aufkleber.",d:["Vom Bogen aufkleben und einmal scannen – zugeordnet","Fremde sehen nur Kontakt und Störungshilfe"]},
    {k:"vi-vt",v:"anlagen",tun:zu,qr:"KS7HV2",ziel:"#app .narrow",t:"Jetzt live: scannen",x:"Ich scanne den Aufkleber hier auf der Tafel mit meinem iPhone – das iPhone daneben öffnet den Verteiler.",d:["Fernbedienung › „QR scannen“","Kein Suchen nach Kunde und Adresse"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"info"}),ziel:".vu-kopf, #app .narrow",t:"Da ist er",x:"Gescannt – direkt der richtige Verteiler, mit allem was dazugehört.",d:["Vor Ort die schnellste Abkürzung","Neuer Aufkleber: die App fragt, wo er klebt"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"ab"}),ziel:".leg-eti-k, #app .narrow",t:"Beschriftung",x:"Die Beschriftungsstreifen kommen direkt aus den Stromkreisen.",d:["Für den Brother P-touch – je Reihe ein Streifen","Nichts mehr von Hand abtippen"]},
    {k:"vi-vt",vor:()=>({...VTI,tab:"ab"}),ziel:".leg-ab-k, #app .narrow",t:"Abschließen und PDF",x:"Zum Schluss „Abschließen“ – die Legende kommt als PDF beim Kunden in die Bibliothek.",d:["Mit E-CHECK-Plakette und nächstem Prüftermin","Danach gesperrt – wieder öffnen geht jederzeit"]},
    {k:"vi-ipad",kap:true,t:"Am iPad",x:"Dieselbe App – mehr Platz. Gut für den Verteiler vor Ort oder im Büro.",d:["Alles wie am iPhone","Schrank und Legende nebeneinander"]},
    {k:"vi-ipad",vor:()=>({...VTI,tab:"uv"}),ziel:"#app .narrow, #app",t:"Verteiler am iPad",x:"Der Schrank groß – Geräte antippen und bearbeiten.",d:["Seitenbereich rechts zum Bearbeiten","Querformat geht auch"]},
    {k:"vi-ipad",vor:()=>({...VTI,tab:"sk"}),ziel:"#app .narrow, #app",t:"Stromkreise am iPad",x:"Die Legende mit allen Spalten auf einen Blick.",d:["Nach Reihen, nach FI oder wie im Verteiler"]}]);
  dazu("uebersicht",[{k:"vi-pc",kap:true,t:"Am PC – fürs Büro",x:"Dieselben Daten am großen Bildschirm – zum Planen, Prüfen und Abrechnen.",d:["Übersicht: Aufträge, Kalender, Kunden","Gebäudetechnik: Verteiler und Legenden","EVSE: Protokolle und fällige Prüfungen"]},
    ...kap("vi-pc","uebersicht","einstieg",["Die Bereiche","Die Startseite","Prüfungen und Fristen"])]);
  dazu("echeck",[{...(TOURS.echeck.find(x=>x.k==="v-verteiler"&&x.t==="Ein Verteiler")||{}),k:"vi-pc2"},{...(TOURS.echeck.find(x=>x.k==="v-verteiler"&&x.t==="Stromkreise")||{}),k:"vi-pc2"},{...(TOURS.echeck.find(x=>x.k==="v-verteiler"&&x.t==="Abschließen und PDF")||{}),k:"vi-pc2"}].filter(x=>x.t));
  dazu("evse",[...kap("vi-pc3","evse","evse",["Prüfungen","Fällige Prüfungen","Protokolle"]),
    {k:"vi-ende",kap:true,t:"Was noch kommt",x:"Vieles ist schon gebaut, kommt aber erst Schritt für Schritt dazu.",d:["Baustelle: Übergaben, Material, Notizen","Netzwerk und KNX in Gebäudetechnik","Verteilerpläne als kompletter Plansatz (wie hagercad)","Elio für alle"]},
    {k:"vi-ende",kap:true,t:"Und jetzt?",x:"Ausprobieren – und sagen, was fehlt oder stört.",d:["Heute: Apps aufs iPhone holen und einmal anmelden","Bei der nächsten Wallbox-Prüfung EVSE benutzen","Beim nächsten Verteiler die Legende in der App machen","Ideen und Fehler: Einstellungen › „Wünsche und Feedback“"]}]);
  KAPITEL.unshift(
    {k:"vi-start",kurs:"vorstellung",app:"uebersicht",geraet:"handy",t:"Die Apps am iPhone",s:"Einrichten, Startseite, Dock, Kontakte, Aufträge"},
    {k:"vi-blatt",kurs:"vorstellung",app:"uebersicht",geraet:"handy",t:"So funktionieren Blätter",s:"X, Haken, Seiten, Zurück, Wischen"},
    {k:"vi-einst",kurs:"vorstellung",app:"uebersicht",geraet:"handy",t:"Einstellungen",s:"Hell/Dunkel, Textgröße, Haptik"},
    {k:"vi-elio",kurs:"vorstellung",app:"uebersicht",geraet:"handy",t:"Elio",s:"Sonderfunktion – noch nicht bei allen"},
    {k:"vi-evse",kurs:"vorstellung",app:"evse",geraet:"handy",t:"Wallbox-Prüfung",s:"Prüfung, Ladestation, Blätter, Protokoll"},
    {k:"vi-vt",kurs:"vorstellung",app:"echeck",geraet:"handy",t:"Gebäudetechnik – Installation",s:"Verteiler, Legende, QR-Aufkleber live scannen"},
    {k:"vi-ipad",kurs:"vorstellung",app:"echeck",geraet:"ipad",t:"Am iPad",s:"Verteiler und Legende groß"},
    {k:"vi-pc",kurs:"vorstellung",app:"uebersicht",t:"Am PC: Übersicht",s:"Bereiche, Startseite, Fristen"},
    {k:"vi-pc2",kurs:"vorstellung",app:"echeck",t:"Am PC: Verteiler",s:"Verteiler, Stromkreise, PDF"},
    {k:"vi-pc3",kurs:"vorstellung",app:"evse",t:"Am PC: EVSE",s:"Prüfungen, Fällige, Protokolle"},
    {k:"vi-ende",kurs:"vorstellung",app:"evse",t:"Ausblick",s:"Was noch kommt, wie es weitergeht"});
  KURSE.unshift({k:"vorstellung",t:"Vorstellung 05.01.2027",s:"iPhone zuerst: Bedienung, Einstellungen, Elio, EVSE, Verteiler mit QR live – dann iPad und PC"});
})();

let TOUR=null;
/* Schnittstelle für die Tafel-Ansicht (../vorfuehren/): die Apps laufen gekapselt, darum hier ausdrücklich nach außen */
window.VF={kapitel:()=>KAPITEL.map(x=>({...x})),kurse:()=>KURSE.map(x=>({...x})),kurs:k=>tourKurs(k),starte:k=>tourKapitel(k),ende:()=>{ if(TOUR) tourEnde(); },laeuft:()=>!!TOUR,
  gehe:n=>{ try{ if(typeof closeOverlays==="function") closeOverlays(); go(n); scrollTo(0,0); }catch(e){} },
  demoWeg:()=>{ try{ if(typeof demoSchalten==="function") demoSchalten(); }catch(e){} },
  schritt:d=>{ if(TOUR) tourSchritt(d); },
  /* QR live von der Fernbedienung (Max 18.12.2026): Aufkleber öffnen wie nach einem Scan, die Präsentation geht einen Schritt weiter */
  scan:t=>{ try{ const c=typeof scNorm==="function"?scNorm(t):null; if(!c){ if(typeof toast==="function") toast("Kein Irrgang-Aufkleber erkannt"); return; } if(typeof closeOverlays==="function") closeOverlays();
    if(typeof toast==="function") toast("Gescannt: "+c.replace(/^(.{3})/,"$1 ")); if(typeof navHaptik==="function") navHaptik();
    setTimeout(()=>{ if(TOUR&&TOURS[TOUR.app]&&TOURS[TOUR.app][TOUR.i]&&TOURS[TOUR.app][TOUR.i].qr) tourSchritt(1); else if(typeof qrOeffnen==="function") qrOeffnen(c); else if(typeof appSprung==="function") appSprung(`../echeck/#qr=${encodeURIComponent(c)}`); },700); }catch(e){} },pause:an=>{ if(TOUR) tourPause(typeof an==="boolean"?an:!TOUR.pause); },
  fern:an=>{ try{ if(an) sessionStorage.setItem("irrgang_vf_fern","1"); else sessionStorage.removeItem("irrgang_vf_fern"); }catch(e){} document.getElementById("tourBox")?.classList.toggle("fern",!!an); }};
const tourFernAn=()=>{ try{ return sessionStorage.getItem("irrgang_vf_fern")==="1"; }catch(e){ return false; } };
const kapVon=k=>KAPITEL.find(x=>x.k===k)||null;
const kapSchritte=(app,k)=>(TOURS[app]||[]).map((s,i)=>({s,i})).filter(x=>x.s.k===k);
/* Nächstes Kapitel IM SELBEN KURS (am Kursende: nichts mehr) */
const kapNach=k=>{ const K=kapVon(k); if(!K) return null; const list=kursKaps(K.kurs); const i=list.findIndex(x=>x.k===k); return i<0?null:list[i+1]||null; };
/* Ganzen Kurs starten: beim ersten Kapitel beginnen, der Fortlauf bleibt dank kapNach im Kurs */
function tourKurs(kurs){ const list=kursKaps(kurs); if(list.length) tourKapitel(list[0].k); }
/* Nur auf iPad und PC (ab iPad-Breite) – auf dem Handy ist dafür kein Platz und keiner präsentiert vom Handy */
const tourMoeglich=()=>TOUR_EXTERN||matchMedia("(min-width:744px)").matches;
const tourMerk=()=>{ try{ if(TOUR) sessionStorage.setItem(TOUR_SK,JSON.stringify({app:TOUR.app,i:TOUR.i,kap:TOUR.kap||null})); else sessionStorage.removeItem(TOUR_SK); }catch(e){} };
let tourPulsT=null;
const tourPuls=an=>{ clearInterval(tourPulsT); const p=()=>{ try{ localStorage.setItem(TOUR_PULS,String(Date.now())); }catch(e){} }; if(an){ p(); tourPulsT=setInterval(p,4000); } else { try{ localStorage.removeItem(TOUR_PULS); }catch(e){} } };
/* Beispieldaten einschalten (nur dieses Gerät); neu=true: frische Präsentation ⇒ „Nur Beispieldaten“ an */
/* Die Präsentation schaltet Beispieldaten nur dann selbst ein (und am Ende wieder aus), wenn sie vorher aus waren.
   Wer sie über Einstellungen › Entwickler › Beispieldaten eingeschaltet hat, behält sie nach der Präsentation. */
const TOUR_DEMO="irrgang_demo_tour", TOUR_NUR_VOR="irrgang_tour_nur_vorher";
function tourDemoAn(neu){ try{ if(neu){ sessionStorage.setItem(TOUR_NUR_VOR,localStorage.getItem("irrgang_nur_demo")||"0"); localStorage.setItem("irrgang_nur_demo","1"); }
  if(typeof demoAn==="function"&&!demoAn()&&typeof demoUmschalten==="function"){ localStorage.setItem(TOUR_DEMO,"1"); demoUmschalten(true); } else if(typeof render==="function") render(); }catch(e){} }
function tourStart(app,ab,neu,kap){ const L=TOURS[app||TOUR_APP]; if(!L||!L.length) return; if(!tourMoeglich()){ if(typeof toast==="function") toast("Den Präsentationsmodus gibt es auf iPad und PC"); return; }
  if(typeof closeOverlays==="function") closeOverlays(); tourDemoAn(neu);
  TOUR={app:app||TOUR_APP,i:Math.max(0,Math.min(ab||0,L.length-1)),kap:kap||null}; tourMerk(); tourPuls(true);
  document.body.classList.add("tour-an"); if(!document.getElementById("tourLayer")) document.body.insertAdjacentHTML("beforeend",`<div id="tourLayer" aria-live="polite"><div id="tourSpot"></div><div id="tourBox" role="dialog" aria-label="Präsentation"></div></div>`);
  document.getElementById("tourLayer").style.display=""; tourWisch(); tourFab(); setTimeout(tourZeig,250); }
/* Beenden: Beispieldaten wieder entfernen (lädt die App neu) */
function tourEnde(){ TOUR=null; tourMerk(); tourPuls(false); try{ if(window.parent!==window) window.parent.postMessage({irrTour:{ende:true}},location.origin); }catch(e){} document.body.classList.remove("tour-an","tour-pause"); document.getElementById("tourLayer")?.remove(); document.getElementById("tourFab")?.remove(); tourMenuZu();
  let selbst=false; try{ selbst=localStorage.getItem(TOUR_DEMO)==="1"; localStorage.removeItem(TOUR_DEMO); const v=sessionStorage.getItem(TOUR_NUR_VOR); localStorage.setItem("irrgang_nur_demo",selbst?"0":(v||"0")); sessionStorage.removeItem(TOUR_NUR_VOR); }catch(e){}
  if(selbst&&typeof demoAn==="function"&&demoAn()){ if(typeof toast==="function") toast("Präsentation beendet – Beispieldaten werden entfernt"); setTimeout(()=>demoUmschalten(false),600); } else if(typeof render==="function") render(); }
/* ---- Schwebender Knopf: pausieren (frei zeigen und erklären), fortsetzen, springen, beenden ---- */
const TOUR_IC={play:"M8 5v14l11-7z",pause:"M6 19h4V5H6v14zm8-14v14h4V5h-4z",zur:"M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",vor:"M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"};
const tourSvg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${TOUR_IC[k]}"/></svg>`;
/* Das iPad wird auf die Tafel gespiegelt – alle sehen, was auf dem iPad ist. Darum während der Präsentation KEIN schwebender Knopf:
   gesteuert wird über die Karte (Weiter/Zurück, Wischen), einen Bluetooth-Klicker oder lange auf den Kartenkopf drücken (Menü).
   Nur in der Pause bleibt ein kleiner runder Knopf zum Zurückkehren (lange drücken = Menü, verschiebbar). */
function tourFab(){ if(!TOUR) return; let f=document.getElementById("tourFab");
  if(!TOUR.pause||tourFernAn()||TOUR_EXTERN){ f?.remove(); return; }   /* ferngesteuert: Pause/Weiter kommt vom iPad, an der Tafel kein Knopf */
  if(!f){ document.body.insertAdjacentHTML("beforeend",`<button type="button" id="tourFab" aria-label="Präsentation steuern"></button>`); f=document.getElementById("tourFab");
    let pos=null; try{ pos=JSON.parse(localStorage.getItem("irrgang_tour_fab")||"null"); }catch(e){}
    const setz=(x,y)=>{ const w=f.offsetWidth||160, h=f.offsetHeight||48; f.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+"px"; f.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+"px"; };
    requestAnimationFrame(()=>setz(pos?pos.x*innerWidth:16,pos?pos.y*innerHeight:innerHeight-(f.offsetHeight||52)-16)); /* Standard: unten links */
    let zug=null, lang=null; f.addEventListener("pointerdown",e=>{ zug={x:e.clientX,y:e.clientY,l:f.offsetLeft,t:f.offsetTop,weit:false}; f.setPointerCapture(e.pointerId); clearTimeout(lang); lang=setTimeout(()=>{ if(zug&&!zug.weit){ zug.lang=true; tourLang=Date.now(); tourMenu(f); } },550); });
    f.addEventListener("pointermove",e=>{ if(!zug) return; const dx=e.clientX-zug.x, dy=e.clientY-zug.y; if(Math.hypot(dx,dy)>6){ zug.weit=true; clearTimeout(lang); } if(zug.weit){ setz(zug.l+dx,zug.t+dy); tourMenuZu(); } });
    f.addEventListener("pointerup",()=>{ clearTimeout(lang); if(!zug) return; const weit=zug.weit, lg=zug.lang; zug=null; if(lg){ f.dataset.gezogen="1"; setTimeout(()=>delete f.dataset.gezogen,50); return; } if(weit){ try{ localStorage.setItem("irrgang_tour_fab",JSON.stringify({x:f.offsetLeft/innerWidth,y:f.offsetTop/innerHeight})); }catch(e){} f.dataset.gezogen="1"; setTimeout(()=>delete f.dataset.gezogen,50); } }); }
  f.classList.add("pause"); f.setAttribute("aria-label","Präsentation fortsetzen – lange drücken für das Menü"); f.innerHTML=tourSvg("play"); }
function tourMenuZu(){ document.getElementById("tourMenu")?.remove(); }
/* Pause-Knopf antippen (Max 02.12.2026): nicht gleich weiter, sondern kurz fragen – fortsetzen oder beenden. Lange drücken = großes Menü. */
function tourMiniMenu(anker){ if(!TOUR) return; if(document.getElementById("tourMenu")){ tourMenuZu(); return; }
  document.body.insertAdjacentHTML("beforeend",`<div id="tourMenu" class="klein" role="menu"><button class="tm-i haupt" data-tour="weiterspielen">${tourSvg("play")}<span>Präsentation fortsetzen</span></button><button class="tm-i weg" data-tour="ende"><span>Präsentation beenden</span></button></div>`);
  const m=document.getElementById("tourMenu"), r=anker.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight;
  m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px"; m.style.top=(r.top-h-8>8?r.top-h-8:Math.min(innerHeight-h-8,r.bottom+8))+"px"; }
function tourMenu(anker){ if(!TOUR) return; if(document.getElementById("tourMenu")){ tourMenuZu(); return; } const f=anker||document.getElementById("tourFab")||document.getElementById("tourBox"), L=TOURS[TOUR.app], nd=typeof nurDemo==="function"&&nurDemo();
  const ak=(L[TOUR.i]||{}).k, S=L.map((s,k)=>({s,k})).filter(x=>!TOUR.kap||x.s.k===TOUR.kap);
  document.body.insertAdjacentHTML("beforeend",`<div id="tourMenu" role="menu">
    <button class="tm-i haupt" data-tour="${TOUR.pause?"weiterspielen":"pause"}">${tourSvg(TOUR.pause?"play":"pause")}<span>${TOUR.pause?"Präsentation fortsetzen":"Pausieren – frei zeigen"}</span></button>
    <div class="tm-reihe"><button class="tm-i" data-tour="zurueck" ${TOUR.i?"":"disabled"}>${tourSvg("zur")}Zurück</button><button class="tm-i" data-tour="weiter">Weiter${tourSvg("vor")}</button></div>
    <div class="tm-l">${esc(TOUR.kap?(kapVon(TOUR.kap)||{}).t||"":TOUR_NAME[TOUR.app])} – Schritt wählen</div><div class="tm-schritte">${S.map(({s,k},j)=>`<button class="tm-s${k===TOUR.i?" an":""}${s.kap?" kap":""}" data-tour="geh" data-v="${k}"><b>${j+1}</b><span>${esc(s.t)}</span></button>`).join("")}</div>
    <div class="tm-l">Kapitel</div><div class="tm-schritte">${KAPITEL.map((x,j)=>`<button class="tm-s${x.k===ak?" an":""}" data-tour="kapitel" data-v="${x.k}"><b>${j+1}</b><span>${esc(x.t)}</span></button>`).join("")}</div>
    <button class="tm-i" data-tour="nurdemo"><span>Nur Beispieldaten</span><span class="schalter${nd?" an":""}" aria-hidden="true"><i></i></span></button>
    <button class="tm-i weg" data-tour="ende"><span>Präsentation beenden</span></button></div>`);
  const m=document.getElementById("tourMenu"), r=f.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight;
  m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px"; m.style.top=(r.top-h-8>8?r.top-h-8:Math.max(8,Math.min(innerHeight-h-8,r.bottom+8)))+"px";
  m.querySelector(".tm-s.an")?.scrollIntoView({block:"center"}); }
function tourPause(an){ if(!TOUR) return; TOUR.pause=an; setTimeout(()=>tourMelden(),0); const l=document.getElementById("tourLayer"); if(l) l.style.display=an?"none":""; document.body.classList.toggle("tour-pause",an); tourMenuZu(); tourFab(); if(!an) tourZeig(); }
function tourSicht(el){ if(!el) return false; const r=el.getBoundingClientRect(), st=getComputedStyle(el); return r.width>4&&r.height>4&&st.visibility!=="hidden"&&st.display!=="none"&&!el.closest("[hidden]"); }
function tourZiel(sel){ if(!sel) return null; for(const s of sel.split(/\s*,\s*/)){ const el=[...document.querySelectorAll(s)].find(tourSicht); if(el) return el; } return null; }
let tourVorher=null;
async function tourZeig(){ try{ await tourZeig2(); }catch(e){ console.warn("Präsentation:",e&&e.stack||e); } }
async function tourZeig2(){ if(!TOUR) return; const L=TOURS[TOUR.app], s=L[TOUR.i];
  /* Was der letzte Schritt geöffnet hat, wieder zu */
  if(tourVorher&&tourVorher!==s){ if(tourVorher.auf&&typeof closeOverlays==="function") closeOverlays(); }
  if(!s.vg){ try{ if(typeof VG_SEL!=="undefined"&&VG_SEL){ VG_SEL=null; if(nav.v==="auftraege"&&!s.tun) render(); } }catch(e){} }
  tourVorher=s;
  /* Tafel-Ansicht: Schritte im Pläne-Programm (prog:true) laufen im echten Programm – der PC-Rahmen lädt dafür um, die Präsentation geht danach weiter */
  if(TOUR_ROLLE==="pc"&&typeof PW_PROG!=="undefined"&&typeof pwVfLaden==="function"&&!!s.prog!==PW_PROG){ tourMerk();
    const zz=s.vor?s.vor():{v:s.v||"start"}; pwVfLaden(s.prog?"#programm=plaene-vt&ziel="+encodeURIComponent(JSON.stringify(zz)):""); return; }
  /* Seite wechseln, falls der Schritt woanders spielt */
  let z=s.vor?s.vor():null; if(!z&&s.v) z={v:s.v,...(s.id?{id:s.id}:{}),...(s.tab?{tab:s.tab}:{})};
  if(z&&typeof go==="function"){ const DET=["kunde","baustelle","anl","masch"]; if(DET.includes(z.v)&&!z.id){ const k=(typeof live==="function"?live("kunden"):[])[0]; if(z.v==="kunde"&&k) z.id=k.id; }
    if(!DET.includes(z.v)||z.id){ if(Object.keys(z).some(k=>nav[k]!==z[k])){ go(z); scrollTo(0,0); } else if(s.tun) go(z); } }
  /* Tafel-Ansicht: Schritt mit mitteilung:{app,t,x,geraet} ⇒ Systemmitteilung am nachgebildeten Handy/iPad (Max 16.12.2026) */
  if(s.mitteilung&&TOUR_ROLLE){ try{ parent.postMessage({irrSys:{mitteilung:s.mitteilung}},location.origin); }catch(e){} }
  if(s.tun){ try{ s.tun(); }catch(e){ console.warn("Präsentation:",e); } await new Promise(r=>setTimeout(r,450)); if(typeof render==="function"&&s.v==="anl") render(); }
  let el=null; for(let n=0;n<15&&s.ziel&&!s.kap&&!(el=tourZiel(s.ziel));n++) await new Promise(r=>setTimeout(r,100));
  if(!TOUR||TOURS[TOUR.app][TOUR.i]!==s)return;
  if(el){ const r=el.getBoundingClientRect(), H=innerHeight; /* große Bereiche: nur scrollen, wenn ihr Anfang nicht zu sehen ist */
    if(r.height>H*.6){ if(r.top<0||r.top>H*.45) scrollBy({top:r.top-90,behavior:"smooth"}); }
    else if(r.top<70||r.bottom>H-20) el.scrollIntoView({block:"center",behavior:"smooth"});
    await new Promise(r=>setTimeout(r,360)); }
  tourMale(el,s); tourMelden(s); }
/* Tafel-Ansicht (../vorfuehren/): läuft die App dort im Rahmen, erfährt die Seite nach jedem Schritt App, Ansicht und Kapitel – Handy und iPad laufen mit */
function tourMelden(s){ try{ if(window.parent===window||!TOUR) return; s=s||TOURS[TOUR.app][TOUR.i]; const n=typeof nav!=="undefined"?JSON.parse(JSON.stringify(nav)):null;
  const k=TOUR.kap||s.k||null, K=k?kapSchritte(TOUR.app,k):null, j=K?K.findIndex(x=>x.i===TOUR.i)+1:TOUR.i+1, kn=KAPITEL.findIndex(x=>x.k===k);
  const kurs=kursVon(k), kursT=(KURSE.find(c=>c.k===kurs)||{}).t||"";
  window.parent.postMessage({irrTour:{app:TOUR.app,i:TOUR.i,kap:k,kurs,kursT,t:s.t,x:s.x||"",d:s.d||[],j,n:K?K.length:TOURS[TOUR.app].length,kapT:(kapVon(k)||{}).t||"",kapNr:kn+1,pause:!!TOUR.pause,nav:n,rolle:TOUR_ROLLE,prog:!!s.prog,qr:s.qr||""}},location.origin); }catch(e){} }
/* Platz für die Karte: rechts, links, unten, oben – sonst unten in die Ecke über das Ziel */
function tourPlatz(x,y,w,h,bw,bh,W,H){ const g=20, rand=16, c=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const opt=[["r",W-(x+w)-g-rand>=bw,()=>({left:x+w+g,top:c(y+h/2-bh/2,rand,H-bh-rand)})],["l",x-g-rand>=bw,()=>({left:x-g-bw,top:c(y+h/2-bh/2,rand,H-bh-rand)})],
    ["u",H-(y+h)-g-rand>=bh,()=>({left:c(x+w/2-bw/2,rand,W-bw-rand),top:y+h+g})],["o",y-g-rand>=bh,()=>({left:c(x+w/2-bw/2,rand,W-bw-rand),top:y-g-bh})]];
  /* breite Ziele lieber darunter/darüber, hohe lieber daneben */
  const reihe=w>W*.55?["u","o","r","l"]:["r","l","u","o"];
  for(const k of reihe){ const o=opt.find(x=>x[0]===k); if(o[1]) return o[2](); }
  return {left:W-bw-rand,top:c(H/2-bh/2,rand,H-bh-rand),dock:true}; /* kein Platz: Karte rechts andocken, Hervorhebung wird links davon gekürzt */ }
function tourMale(el,s){ const sp=document.getElementById("tourSpot"), bx=document.getElementById("tourBox"), ly=document.getElementById("tourLayer"); if(!sp||!bx||!TOUR) return; const L=TOURS[TOUR.app], i=TOUR.i;
  if(TOUR_EXTERN){ bx.style.display="none"; ly.classList.toggle("kap",!el);
    if(el){ const r=el.getBoundingClientRect(), p=8; Object.assign(sp.style,{left:Math.max(4,r.left-p)+"px",top:Math.max(4,r.top-p)+"px",width:Math.min(innerWidth-8,r.width+2*p)+"px",height:Math.min(innerHeight-8,r.height+2*p)+"px",opacity:1}); sp.classList.remove("leer"); }
    else { Object.assign(sp.style,{left:"50%",top:"50%",width:"0px",height:"0px",opacity:0}); sp.classList.add("leer"); }
    return; }
  const K=TOUR.kap?kapSchritte(TOUR.app,TOUR.kap):null, j=K?Math.max(0,K.findIndex(x=>x.i===i)):i, n=K?K.length:L.length, letzte=j===n-1;
  const naechste=TOUR_FOLGE[TOUR_FOLGE.indexOf(TOUR.app)+1], kapN=TOUR.kap?kapNach(TOUR.kap):null, kap=!!s.kap||!el, kt=(kapVon(s.k)||{}).t||"";
  const knopf=letzte?(TOUR.kap?(kapN?`<button class="tb-w" data-tour="kapitel" data-v="${kapN.k}">Weiter: ${esc(kapN.t)}${tourSvg("vor")}</button>`:`<button class="tb-w" data-tour="ende">Präsentation beenden</button>`)
    :naechste?`<button class="tb-w" data-tour="app" data-v="${naechste}">Weiter: ${esc(TOUR_NAME[naechste])}${tourSvg("vor")}</button>`:`<button class="tb-w" data-tour="ende">Präsentation beenden</button>`):`<button class="tb-w" data-tour="weiter">Weiter${tourSvg("vor")}</button>`;
  const punkte=s.d&&s.d.length?`<ul class="tb-d">${s.d.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
  bx.className=(kap?"kap":"")+(tourFernAn()?" fern":""); ly.classList.toggle("kap",kap);
  bx.innerHTML=`<div class="tb-k"><span class="tb-app">${esc(TOUR_NAME[TOUR.app])}${kt?` · ${esc(kt)}`:""}</span><span class="tb-n">${j+1} / ${n}</span><button class="tb-zu" data-tour="pause" aria-label="Pause – frei zeigen" title="Pause (P)">${tourSvg("pause")}</button></div>
    <h3>${esc(s.t)}</h3>${s.x?`<p>${esc(s.x)}</p>`:""}${punkte}
    <div class="tb-bar"><i style="width:${Math.round((j+1)/n*100)}%"></i></div>
    <div class="tb-f">${j?`<button class="tb-z" data-tour="zurueck" aria-label="Zurück">${tourSvg("zur")}</button>`:""}<button class="tb-kw" data-tour="kapwahl">Kapitel</button><span style="flex:1"></span>${knopf}</div>`;
  const W=innerWidth, H=innerHeight;
  if(!kap){ const r=el.getBoundingClientRect(), p=10, x=Math.max(6,r.left-p), y=Math.max(6,r.top-p), w=Math.min(W-12,r.width+2*p), h=Math.min(H-12,r.height+2*p);
    Object.assign(sp.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px",opacity:1}); sp.classList.remove("leer"); sp.classList.remove("puls"); void sp.offsetWidth; sp.classList.add("puls");
    const bw=Math.min(Math.max(380,W*.34),560,W-32); bx.style.width=bw+"px"; bx.style.transform="none"; const bh=bx.offsetHeight;
    const pos=tourPlatz(x,y,w,h,bw,bh,W,H); Object.assign(bx.style,{left:pos.left+"px",top:pos.top+"px"});
    if(pos.dock&&x+w>pos.left-18&&pos.left-18-x>=220) sp.style.width=(pos.left-18-x)+"px"; }
  else { Object.assign(sp.style,{left:W/2+"px",top:H/2+"px",width:"0px",height:"0px",opacity:1}); sp.classList.add("leer");
    const bw=Math.min(760,W-48); bx.style.width=bw+"px"; Object.assign(bx.style,{left:"50%",top:"50%",transform:"translate(-50%,-50%)"}); }
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }
function tourSchritt(d){ if(!TOUR) return; const L=TOURS[TOUR.app], n=TOUR.i+d; if(n<0) return;
  if(TOUR.kap&&(n>=L.length||L[n].k!==TOUR.kap)){ if(d<0) return; const nx=kapNach(TOUR.kap); if(nx) tourKapitel(nx.k); else tourEnde(); return; }
  if(n>=L.length){ const nx=TOUR_FOLGE[TOUR_FOLGE.indexOf(TOUR.app)+1]; if(nx) tourApp(nx); else tourEnde(); return; } TOUR.i=n; tourMerk(); if(TOUR.pause) tourPause(false); else { tourFab(); tourZeig(); } }
function tourApp(app,i,kap){ i=i||0; kap=kap||null; if(app===TOUR_APP){ if(TOUR){ TOUR.i=i; TOUR.kap=kap; tourMerk(); if(TOUR.pause) tourPause(false); else { tourFab(); tourZeig(); } } else tourStart(app,i,true,kap); return; }
  try{ sessionStorage.setItem(TOUR_SK,JSON.stringify({app,i,kap})); }catch(e){} if(!TOUR) tourDemoAn(true);
  const pfad={uebersicht:"uebersicht",evse:"evse",baustelle:"baustelle",echeck:"echeck"}[app]; location.href=`../${pfad}/?tour=${app}`; }
/* Ein Kapitel starten (auch aus einer anderen App oder von der Vorführseite) */
function tourKapitel(k){ const K=kapVon(k); if(!K) return; const S=kapSchritte(K.app,k); if(!S.length) return;
  if(TOUR_ROLLE&&(K.geraet||"pc")!==TOUR_ROLLE){ /* gehört auf ein anderes Gerät der Tafel ⇒ hier still beenden, die Tafel startet es dort */
    if(TOUR){ TOUR=null; tourMerk(); document.body.classList.remove("tour-an","tour-pause"); document.getElementById("tourLayer")?.remove(); document.getElementById("tourFab")?.remove(); tourMenuZu(); }
    try{ window.parent.postMessage({irrTour:{wunsch:k}},location.origin); }catch(e){} return; } if(typeof closeOverlays==="function") closeOverlays(); tourMenuZu(); tourApp(K.app,S[0].i,k); }
/* Wischen auf der Karte (iPad): links = weiter, rechts = zurück. tourLang: Zeitpunkt des letzten langen Drückens – der Klick danach darf das Menü nicht gleich wieder schließen */
let tourLang=0, tourEsc=0, tourTipp=0;
function tourWisch(){ const l=document.getElementById("tourLayer"); if(!l||l.dataset.w) return; l.dataset.w="1"; let st=null;
  let lang=null;
  l.addEventListener("pointerdown",e=>{ st={x:e.clientX,y:e.clientY}; clearTimeout(lang); const k=e.target.closest&&e.target.closest(".tb-k"); if(k&&!e.target.closest("button")) lang=setTimeout(()=>{ st=null; tourLang=Date.now(); tourMenu(k); },550); });
  l.addEventListener("pointermove",e=>{ if(st&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>8) clearTimeout(lang); });
  l.addEventListener("pointerup",e=>{ clearTimeout(lang);
    const k=e.target.closest&&e.target.closest(".tb-k"); if(k&&!e.target.closest("button")&&st){ const j=Date.now(); if(j-tourTipp<380){ tourTipp=0; st=null; tourLang=j; tourMenu(k); return; } tourTipp=j; }
    if(!st||!TOUR||TOUR.pause) return; const dx=e.clientX-st.x, dy=e.clientY-st.y; st=null; if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5) tourSchritt(dx<0?1:-1); }); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-tour]"); if(b){ e.stopImmediatePropagation(); e.preventDefault(); const a=b.dataset.tour;
    if(a==="weiter"){ tourMenuZu(); tourSchritt(1); } else if(a==="zurueck"){ tourMenuZu(); tourSchritt(-1); } else if(a==="ende") tourEnde(); else if(a==="app"){ tourMenuZu(); tourApp(b.dataset.v); } else if(a==="kapitel") tourKapitel(b.dataset.v); else if(a==="kurs") tourKurs(b.dataset.v); else if(a==="kapwahl"){ if(TOUR&&!TOUR.pause) tourPause(true); tourWahl(); }
    else if(a==="pause") tourPause(true); else if(a==="weiterspielen") tourPause(false);
    else if(a==="geh"&&TOUR){ tourMenuZu(); TOUR.i=+b.dataset.v; tourMerk(); if(TOUR.pause) tourPause(false); else { tourFab(); tourZeig(); } }
    else if(a==="nurdemo"){ const an=!(typeof nurDemo==="function"&&nurDemo()); if(typeof nurDemoSetzen==="function") nurDemoSetzen(an); const s=b.querySelector(".schalter"); if(s) s.classList.toggle("an",an); if(TOUR&&!TOUR.pause) setTimeout(tourZeig,200); }
    else if(a==="start"){ if(typeof closeOverlays==="function") closeOverlays(); const app=b.dataset.v||TOUR_APP; if(app===TOUR_APP) tourStart(app,0,true); else tourApp(app); }
    else if(a==="tafel"){ location.href="../vorfuehren/"; } else if(a==="fern"){ if(typeof closeOverlays==="function") closeOverlays(); if(typeof vfFernOeffnen==="function") vfFernOeffnen(); } return; }
  const fab=e.target.closest&&e.target.closest("#tourFab"); if(fab){ e.stopImmediatePropagation(); e.preventDefault(); if(!fab.dataset.gezogen) tourMiniMenu(fab); return; }
  if(Date.now()-tourLang<900){ e.stopImmediatePropagation(); e.preventDefault(); return; }
  if(document.getElementById("tourMenu")&&!(e.target.closest&&e.target.closest("#tourMenu"))) tourMenuZu();
  if(TOUR&&!TOUR.pause&&e.target.closest&&e.target.closest("#tourLayer")){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
document.addEventListener("keydown",e=>{ if(!TOUR) return; const k=e.key, tippt=e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  /* Beenden: Umschalt+Esc oder Esc zweimal kurz hintereinander (das erste Esc pausiert, das zweite beendet) */
  if(k==="Escape"){ const jetzt=Date.now(), doppelt=jetzt-(tourEsc||0)<700; tourEsc=jetzt; if(e.shiftKey||doppelt){ e.preventDefault(); e.stopImmediatePropagation(); tourEsc=0; tourEnde(); return; } }
  /* Klicker (Bluetooth, am iPad als Tastatur): Bild ab/auf = weiter/zurück, „Bildschirm schwarz“ (b oder .) und F5 = Pause/weiter */
  if(((["p","P","b","B","."].includes(k))&&!tippt&&!e.ctrlKey&&!e.metaKey)||k==="F5"||(k==="Escape"&&!TOUR.pause)){ e.preventDefault(); e.stopImmediatePropagation(); tourPause(!TOUR.pause); return; }
  if(TOUR.pause){ if(k==="PageDown"||k==="PageUp"){ e.preventDefault(); e.stopImmediatePropagation(); tourPause(false); } return; } /* pausiert: Tastatur gehört der App, nur der Klicker holt zurück */
  if(k==="m"||k==="M"){ e.preventDefault(); tourMenu(); return; }
  if(["ArrowRight","ArrowDown","PageDown"," ","Enter"].includes(k)){ e.preventDefault(); e.stopImmediatePropagation(); tourSchritt(1); }
  else if(["ArrowLeft","ArrowUp","PageUp","Backspace"].includes(k)){ e.preventDefault(); e.stopImmediatePropagation(); tourSchritt(-1); } },true);
addEventListener("resize",()=>{ if(TOUR){ if(!tourMoeglich()){ tourEnde(); return; } tourMenuZu(); if(!TOUR.pause) tourZeig(); } });
/* Nach dem Laden: Sprung aus einer anderen App (?tour=) oder Neuladen mitten in der Präsentation ⇒ weiter.
   Sonst: Beispieldaten noch an, aber nirgends läuft eine Präsentation (Tab geschlossen o. Ä.) ⇒ aufräumen. */
addEventListener("load",()=>{ let q=null, gem=null;
  /* Handy/iPad-Rahmen der Tafel: nur die eigene Präsentation fortsetzen (Handy-/iPad-Kapitel), nie aufräumen */
  if(TOUR_EXTERN||/[?&]vf=geraet\b/.test(location.search)){ try{ gem=JSON.parse(sessionStorage.getItem(TOUR_SK)||"null"); }catch(e){}
    if(TOUR_EXTERN&&gem&&gem.app===TOUR_APP&&TOURS[gem.app]) setTimeout(()=>tourStart(gem.app,gem.i,false,gem.kap),1800); return; } try{ q=new URLSearchParams(location.search).get("tour"); gem=JSON.parse(sessionStorage.getItem(TOUR_SK)||"null"); }catch(e){}
  if(q&&TOURS[q]){ history.replaceState(null,"",location.pathname); setTimeout(()=>tourStart(q,gem&&gem.app===q?gem.i:0,false,gem&&gem.app===q?gem.kap:null),1800); return; }
  if(gem&&gem.app===TOUR_APP&&TOURS[gem.app]){ setTimeout(()=>tourStart(gem.app,gem.i,false,gem.kap),1800); return; }
  /* nur aufräumen, wenn die Präsentation die Beispieldaten selbst eingeschaltet hat – von Hand eingeschaltete bleiben */
  setTimeout(()=>{ try{ if(TOUR||typeof demoAn!=="function"||!demoAn()||localStorage.getItem(TOUR_DEMO)!=="1") return; const p=+localStorage.getItem(TOUR_PULS)||0; if(Date.now()-p>15000){ localStorage.removeItem(TOUR_DEMO); localStorage.setItem("irrgang_nur_demo","0"); demoUmschalten(false); } }catch(e){} },5000); });
/* Labor › Vorführen (Max 02.12.2026: sauber getrennt statt eines Sammel-Eintrags) */
function tourZeilen(){ const pc=tourMoeglich(), z=(attr,ic,t,sub)=>`<div class="li" role="button" tabindex="0" ${attr}><span class="av">${icon(ic)}</span><span class="lt"><span class="h">${t}</span><span class="s">${sub}</span></span>${icon("chev")}</div>`;
  return (pc?z('data-act="tourWahl"',"bulb","Präsentation",`${KAPITEL.length} Kapitel über alle Apps – auf diesem Gerät zeigen`)+z('data-tour="tafel"',"bulb","Tafel-Ansicht","Für den Touch-Fernseher: PC, Handy und iPad nebeneinander"):"")
    +z('data-tour="fern"',"bulb","Fernbedienung","Die Tafel von diesem Gerät aus steuern – mit Notizzettel")
    +(typeof demoZeile==="function"?demoZeile():""); }
const tourZeile=tourZeilen;
/* Auswahl der Kapitel – gruppiert nach App, Handy- und iPad-Kapitel extra (die laufen in der Tafel-Ansicht auf dem Gerät) */
function tourWahl(){ const n=k=>kapSchritte((kapVon(k)||{}).app,k).length;
  const zeile=x=>`<button class="li" data-tour="kapitel" data-v="${x.k}"><span class="av vf-nr">${KAPITEL.indexOf(x)+1}</span><span class="lt"><span class="h">${esc(x.t)}</span><span class="s">${esc(x.s)} · ${n(x.k)} Schritte</span></span>${icon("chev")}</button>`;
  const grup=KURSE.map(c=>[c,kursKaps(c.k)]).filter(g=>g[1].length);
  dialog("Präsentation",`<div class="list"><button class="li" data-tour="start" data-v="uebersicht"><span class="av">${icon("bulb")}</span><span class="lt"><span class="h">Alles von vorne</span><span class="s">Alle Kurse der Reihe nach</span></span>${icon("chev")}</button></div>
    ${grup.map(([c,K])=>`<div class="sec-lbl">${esc(c.t)}</div><div class="list"><button class="li" data-tour="kurs" data-v="${c.k}"><span class="av">${icon("bulb")}</span><span class="lt"><span class="h">Ganzer Kurs</span><span class="s">${esc(c.s)} · ${K.length} Kapitel</span></span>${icon("chev")}</button>${K.map(zeile).join("")}</div>`).join("")}
    <p class="sup" style="margin:14px 4px 0">Steuern: Knöpfe auf der Karte, wischen oder Bluetooth-Klicker (Bild ab/auf). Pause: Pause-Symbol oder „Bildschirm schwarz“ am Klicker. Beenden: Esc zweimal. Handy- und iPad-Kapitel am besten in der Tafel-Ansicht zeigen.</p>`,
    `<span style="flex:1"></span><button class="btn-text" data-act="cancel">Schließen</button>`,{breit:true}); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="tourWahl"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault(); tourWahl(); },true);
