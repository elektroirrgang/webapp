/* ===== Beispieldaten für den Präsentationsmodus =====
   Startet der Präsentationsmodus, wird die Demo eingeschaltet (nur auf diesem Gerät). Dann erscheinen Beispielkunden, Aufträge, Baustellen, Übergaben,
   Materialanforderungen und Prüfungen in allen Apps – nur im Speicher dieses Geräts, mit demo:true markiert.
   Sie werden NIE nach SharePoint hochgeladen (der Abgleich überspringt demo-Datensätze). Beim Beenden der Präsentation wird alles
   wieder entfernt, auch was man an Beispieldaten geändert hat. Der Schalter gilt für alle Apps dieses Browsers.
   Bis 27.10.2026 gab es zusätzlich eine eigene „Demo-Vorschau“ (im Profil gespeichert, auf allen Geräten) – die ist weg. */
const DEMO_KEY="irrgang_demo";
/* Schalter gilt systemweit: er steht im eigenen Profil (wird abgeglichen) – so ist die Demo in allen Apps und auf allen eigenen Geräten an.
   Ohne Profil (nicht angemeldet) gilt der Schalter dieses Browsers. */
const demoProfil=()=>{ try{ return typeof profilVon==="function"&&typeof ME!=="undefined"&&ME.mail?profilVon(ME.mail):null; }catch(e){ return null; } };
const demoAn=()=>{ try{ return localStorage.getItem(DEMO_KEY)==="1"; }catch(e){ return false; } };
const DEMO_SPEICHER=[["evse_daten",["kunden","standorte","ladeparks","pruefungen","katalog"]],["baustelle_daten",["baustellen","eintraege","notizen","anforderungen"]],["irrgang_apps",["vorgaenge","geraete","dateien","protokolle","gebaeude","anlagen","termine"]],["echeck_daten",["gebaeude","echecks","betriebsmittel","legenden"]]];
const DEMO_FOTOS={"demo-f-zp":"zp","demo-f-hak":"hak","demo-f-uvalt":"uvalt","demo-f-mangel":"mangel","demo-f-ue-baustrom":"baustrom","demo-f-ue-leerrohr":"leerrohr","demo-f-ue-uv":"uv","demo-f-ue-pa":"pa"};
/* Seit 1.85.0 (Max 02.12.2026) nur noch zwei Vorführkunden, die durch alle vier Apps gehen:
   Privatkunde Jonas Kessler – Einfamilienhaus mit KG (ausgebaut), EG, OG, DG und Garage, PV, Wärmepumpe, Wallbox, KNX und Netzwerk (demoHaus);
   Industriekunde Kunststoffwerk Nordhang – Verwaltung, Spritzgusshallen, NSHV mit Unterverteilern, Maschinen, Ladepark und Rahmenauftrag (demoWerk). */
function demoDaten(){
  const T=864e5, jetzt=Date.now(), vor=(t,h=0)=>jetzt-t*T-h*36e5, tag=t=>new Date(jetzt+t*T).toISOString().slice(0,10);
  const P={ab:{name:"A. Brandl",mail:"a.brandl@elektro-irrgang.de"},ms:{name:"M. Seipp",mail:"m.seipp@elektro-irrgang.de"},mp:{name:"M. Pevec",mail:"m.pevec@elektro-irrgang.de"},ai:{name:"A. Irrgang",mail:"a.irrgang@elektro-irrgang.de"},bu:{name:"Büro",mail:"alex@elektro-irrgang.de"}};
  const r=(o,wer,t)=>Object.assign({demo:true,created:t,updated:t,createdBy:wer,updatedBy:wer},o);
  const H=demoHaus(r,P,vor,tag), W=demoWerk(r,P,vor,tag);
  /* Weitere Beispielkunden (Max 16.12.2026): Eheleute Schmidt (Altbau, Zählerschrank + PV-Anfrage), Bäckerei Wurm (Notdienst), Hausverwaltung Kraus (zwei Mehrfamilienhäuser) */
  const kSchmidt=r({id:"demo-k8",art:"privat",anrede:"eheleute",vorname:"Thomas",nachname:"Schmidt",vorname2:"Sabine",name:"Thomas und Sabine Schmidt",kdnr:"D-1008",strasse:"Hauptstraße 41",plz:"51597",ort:"Morsbach",tel:"02294 000081",mail:"schmidt.morsbach@mail.example",
    kontakte:[{id:"demo-c8t",name:"Thomas Schmidt",rolle:"Eigentümer",tel:"0171 0000081"},{id:"demo-c8s",name:"Sabine Schmidt",rolle:"Eigentümerin",tel:"0171 0000082"},{id:"demo-c8j",name:"Julia Schmidt",rolle:"Mieterin Einliegerwohnung (Tochter)",tel:"0171 0000083"}],ansprech:"Thomas Schmidt",
    notiz:"Zweifamilienhaus Baujahr 1968, Einliegerwohnung im OG an die Tochter vermietet. Alter Zählerschrank im Keller mit Schraubsicherungen, noch klassische Nullung in Teilen der Anlage. Zähler für beide Wohnungen. PV-Anlage mit Speicher für 2027 geplant. Hund im Garten – vorher klingeln."},P.bu,vor(40));
  const kWurm=r({id:"demo-k9",art:"gewerbe",name:"Bäckerei Wurm GmbH",kdnr:"D-1009",strasse:"Kirchstraße 5",plz:"51545",ort:"Waldbröl",tel:"02291 000018",mail:"info@baeckerei-wurm.example",
    kontakte:[{id:"demo-c9w",name:"Bernd Wurm",rolle:"Inhaber – Notdienst-Handy",tel:"0171 0000091"},{id:"demo-c9f",name:"Frau Kaya",rolle:"Filialleitung Verkauf",tel:"02291 000019"}],ansprech:"Bernd Wurm",
    notiz:"Backstube läuft ab 2 Uhr nachts – fällt dort Strom aus, gilt das als Notdienst (Notdienstpauschale lt. Rahmenvereinbarung). Schlüssel für die Backstube beim Nachbarn (Blumen Hoff, Kirchstraße 7). Etagenbackofen 400 V/32 A, Kühlzelle und Teigmaschine eigene Kreise. Verkaufsraum mit LED-Schienen (2021)."},P.bu,vor(200));
  const kKraus=r({id:"demo-k10",art:"gewerbe",name:"Hausverwaltung Kraus",kdnr:"D-1010",strasse:"Bahnhofstraße 12",plz:"51643",ort:"Gummersbach",tel:"02261 000100",mail:"technik@hv-kraus.example",
    kontakte:[{id:"demo-c10k",name:"Frau Kraus",rolle:"Verwalterin",tel:"02261 000101"},{id:"demo-c10h",name:"Herr Demir",rolle:"Hausmeister (beide Häuser)",tel:"0171 0000102"}],ansprech:"Herr Demir",
    notiz:"Verwaltet zwei Mehrfamilienhäuser für uns. Aufträge immer schriftlich per Mail von Frau Kraus, Zugang über den Hausmeister. Treppenhauslicht und Gemeinschaftsstrom laufen über den Allgemeinzähler im Keller."},P.bu,vor(300));
  const kunden=[H.kunde,W.kunde,kSchmidt,kWurm,kKraus], standorte=[...W.standorte,
    r({id:"demo-s10a",kundeId:"demo-k10",name:"MFH Schlossberg 8 (12 Wohnungen)",strasse:"Schlossberg 8",plz:"51597",ort:"Morsbach"},P.bu,vor(300)),
    r({id:"demo-s10b",kundeId:"demo-k10",name:"MFH Talweg 3 (6 Wohnungen)",strasse:"Talweg 3",plz:"51545",ort:"Waldbröl"},P.bu,vor(300))], ladeparks=W.ladeparks;
  const baustellen=[
    r({id:"demo-b1",kundeId:"demo-k6",standortId:"",name:"Ausbau Dachgeschoss",auftragsnr:"A-26117",status:"aktiv",notiz:"DG wird zu Studio, Gästezimmer und Duschbad ausgebaut. Neue Kreise in der UV OG/DG, KNX-Linie 1.2 wird erweitert. Schlüsselsafe an der Garage, Code im Büro.",demoV:2,   /* B2: Aufnahme passend zum Protokoll in der Bibliothek (01.12., A. Irrgang) */
      aufnahme:{v:{datum:tag(-15),von:P.ai.name,anwesend:"Herr und Frau Kessler",ansprech:"Jonas Kessler",objektart:"EFH",nutzung:"Eigennutzung",zustand:["neuwertig"],baujahr:"2019",stockwerke:"KG, EG, OG, DG",wunsch:"DG zu Studio, Gästezimmer und Duschbad ausbauen. Neue Stromkreise in der UV OG/DG, KNX-Linie 1.2 erweitern.",verantw:"Elektro: wir · Trockenbau: Fa. Müller",ansprechOk:"Ja",budgetOk:"Ja"},fotos:{}}},P.ai,vor(16)),
    r({id:"demo-b2",kundeId:"demo-k7",standortId:"demo-s7",name:"Halle 4 – Anschluss zwei Spritzgießmaschinen",auftragsnr:"26-0108",status:"aktiv",notiz:"Neue UV-H0-04 ab NSHV Q 14, zwei Arburg Allrounder 720 A. Anmeldung beim Pförtner, Unterweisung durch die Haustechnik."},P.ai,vor(12)),
    /* Besichtigung wie die OneNote-Seiten des Chefs (12.12.2026): Fotos mit roter Markierung + Anweisung, oben Zu tun und Material – noch ohne Auftrag */
    r({id:"demo-b4",kundeId:"demo-k6",standortId:"",name:"Zählerplatz und Erdung erneuern",status:"besichtigung",notiz:"Kunde will den alten Zählerplatz im Keller loswerden, Küche bekommt eine neue Zuleitung.",
      bes:{am:tag(-3),von:"J. Irrgang",vonMail:"info@elektro-irrgang.de",
        punkte:[["Zählerleitung tauschen 5 × 16, 8 m",1],["Muffen, Schrumpfschlauch",1],["Pressverbinder 16 mm²",0],["Neue Zuleitung Küche 3 × 2,5",0],["Kanal 15 × 15",0],["FI/LS vorhanden",0],["Alle Erdungen mit Aderendhülsen",0],["Erder neu – Stäbe mitnehmen",0]].map(([t,ok],i)=>({id:"demo-bp"+i,t,ok:!!ok,okVon:ok?"M. Pevec":undefined})),
        stellen:[["Zählerschrank","Flexible Adern mit Aderendhülsen versehen",1],["Keller, Wand zum HAK","Vorhandene Zählerleitung fachgerecht mit Muffe bis zum Schrank verlängern, Kabelkanal gegen 110 × 60 austauschen",1],["Unterverteilung","FI/LS ist noch frei – dort die neue Küchenleitung auflegen",0],
          ["Keller","Kraftsteckdose fachgerecht befestigen – hier war der alte Zählerschrank",0],["Keller, Potentialausgleich","Erdungsleitung austauschen gegen NYY 1 × 16 mm²",0],["EG Flur","In der Abzweigdose sind Leinendrähte – im EG tauschen",0],["Küche","Abzweigdose in der Küche öffnen und Zustand prüfen",0]]
          .map(([ort,txt,ok],i)=>({id:"demo-bs"+(i+1),foto:"demo-bes-"+(i+1),ort,txt,von:"J. Irrgang",vonMail:"info@elektro-irrgang.de",am:tag(-3),ok:!!ok,okVon:ok?"M. Pevec":undefined,nach:[]}))}},P.ai,vor(3)),
    r({id:"demo-b3",kundeId:"demo-k7",standortId:"demo-s7",name:"Ladepark Mitarbeiterparkplatz",auftragsnr:"25-0311",status:"fertig"},P.ai,vor(420))];
  const eintraege=[
    r({id:"demo-e1",baustelleId:"demo-b1",datum:tag(0),stand:"Leerrohre im DG verlegt, Dosen in Studio und Gästezimmer gesetzt. KNX-Busleitung bis in den Flur DG gezogen.",offen:"Duschbad: Zuleitung Durchlauferhitzer NYM-J 5×6 ziehen, UV OG/DG F 4.0.5 belegen",mat:[],fotos:[],dabei:["A. Brandl","M. Pevec"]},P.ab,vor(0,3)),
    r({id:"demo-e3",baustelleId:"demo-b1",datum:tag(-2),stand:"Alte Dachbodenbeleuchtung zurückgebaut, Schlitze im Studio gestemmt.",offen:"",mat:[],fotos:[],dabei:["A. Brandl"]},P.ab,vor(2)),
    r({id:"demo-e2",baustelleId:"demo-b2",datum:tag(-1),stand:"Kabelrinne in Halle 4 montiert, NYY-J 5×25 für M-17.5 eingezogen.",offen:"Maschinen werden in KW 51 gestellt – dann anschließen und mit dem Arburg-Service in Betrieb nehmen",mat:[],fotos:[],dabei:["M. Seipp"]},P.ms,vor(1,5)),
    r({id:"demo-e4",baustelleId:"demo-b2",datum:tag(-6),stand:"UV-H0-04 gesetzt, Einspeisung NYY-J 4×120 SM von der NSHV (Q 14) angeschlossen.",offen:"",mat:[],fotos:[],dabei:["M. Seipp","A. Irrgang"]},P.ms,vor(6)),
    r({id:"demo-e5",baustelleId:"demo-b3",datum:tag(-418),stand:"Vier Ladepunkte in Betrieb genommen, Lastmanagement eingerichtet und an die Haustechnik übergeben.",offen:"",mat:[],fotos:[],dabei:["M. Pevec","M. Seipp"]},P.mp,vor(418))];
  const vorgaenge=[
    r({id:"demo-v6",kundeId:"demo-k6",anliegen:"Zweite Wallbox in der Garage",etiketten:["wallbox"],tel:"0171 0000016",s:{anruf:{wer:P.bu,at:vor(9)},anfrage:{wer:P.bu,at:vor(9)},auftrag:{wer:P.bu,at:vor(7),nr:"A-26127"},termin:{wer:P.bu,at:vor(5),datum:tag(2),zeit:"7:30",bis:"12:00",mit:"A. Brandl, M. Pevec"}},zust:{mail:P.ab.mail,name:P.ab.name,at:vor(5),von:P.bu},
      notizen:[{id:"demo-n1",wer:P.bu,at:vor(5),text:"Lastmanagement mit der vorhandenen KEBA, PV-Überschussladen über KNX. Schlüsselsafe an der Garage, Code im Büro."}]},P.bu,vor(9)),
    r({id:"demo-v2",kundeId:"demo-k6",anliegen:"Gartenbeleuchtung mit Bewegungsmeldern, über KNX schaltbar",etiketten:["knx","licht","angebot"],s:{anruf:{wer:P.bu,at:vor(1)},anfrage:{wer:P.bu,at:vor(1)}}},P.bu,vor(1)),
    r({id:"demo-v3",kundeId:"demo-k7",standortId:"demo-s7",anliegen:"Hallenbeleuchtung Halle 2 auf LED umrüsten",etiketten:["licht"],s:{anruf:{wer:P.bu,at:vor(6)},anfrage:{wer:P.bu,at:vor(6)},auftrag:{wer:P.bu,at:vor(4),nr:"26-0115"}}},P.bu,vor(6)),
    /* Tafel wie Trello (12.12.2026): ein „Geistertermin“ (hängt seit Tagen in „Neu“) und eine frische dringende Störung */
    r({id:"demo-v7",kundeName:"Fam. Becker",tel:"02291 000017",anliegen:"Herd in der neuen Küche anschließen",etiketten:["neukunde"],s:{anruf:{wer:P.bu,at:vor(6)}}},P.bu,vor(6)),
    r({id:"demo-v8",kundeId:"demo-k9",demoV:2,tel:"02291 000018",anliegen:"Licht im Verkaufsraum flackert",dringend:true,etiketten:["stoerung"],s:{anruf:{wer:P.bu,at:vor(0,2)}}},P.bu,vor(0,2)),
    /* Plantafel (12.12.2026): Termine in den nächsten Tagen, einer ohne Person, einer noch einzuplanen */
    r({id:"demo-v9",kundeId:"demo-k8",demoV:2,tel:"0171 0000081",anliegen:"Zählerschrank erneuern, neuer APZ",notizen:[{id:"demo-n9",wer:P.bu,at:vor(8),text:"Netzbetreiber-Anmeldung ist raus, Zählerwechsel durch den Netzbetreiber am selben Tag ab 10 Uhr. Strom ist für beide Wohnungen ca. 4 Stunden weg – Familie Schmidt und die Tochter wissen Bescheid."}],etiketten:["angebot"],s:{anruf:{wer:P.bu,at:vor(12)},anfrage:{wer:P.bu,at:vor(12)},auftrag:{wer:P.bu,at:vor(8),nr:"26-0131"},termin:{wer:P.bu,at:vor(3),datum:tag(3),zeit:"7:00",bis:"15:30",mit:"A. Irrgang, M. Pevec",mitMails:[P.ai.mail,P.mp.mail]}}},P.bu,vor(12)),
    r({id:"demo-v10",kundeName:"Praxis Dr. Hahn",anliegen:"E-Check Praxisräume",etiketten:["echeck"],s:{anruf:{wer:P.bu,at:vor(10)},anfrage:{wer:P.bu,at:vor(10)},auftrag:{wer:P.bu,at:vor(7),nr:"26-0127"},termin:{wer:P.bu,at:vor(2),datum:tag(5),zeit:"8:00",bis:"12:00",mit:"M. Seipp",mitMails:[P.ms.mail]}}},P.bu,vor(10)),
    r({id:"demo-v11",kundeId:"demo-k10",standortId:"demo-s10a",demoV:2,tel:"0171 0000102",anliegen:"Zeitschaltuhr Treppenhaus tauschen",etiketten:["stoerung"],s:{anruf:{wer:P.bu,at:vor(4)},anfrage:{wer:P.bu,at:vor(4)},auftrag:{wer:P.bu,at:vor(3),nr:"26-0140"},termin:{wer:P.bu,at:vor(1),datum:tag(6),zeit:"13:00"}}},P.bu,vor(4)),
    r({id:"demo-v12",kundeName:"Autohaus Ley",anliegen:"6 Wallboxen Kundenparkplatz",etiketten:["wallbox"],s:{anruf:{wer:P.bu,at:vor(20)},anfrage:{wer:P.bu,at:vor(20)},auftrag:{wer:P.bu,at:vor(2),nr:"26-0144"}}},P.bu,vor(20)),
    /* Notdienst (16.12.2026): nachts erledigt, Rechnung mit Notdienstpauschale steht aus */
    r({id:"demo-v14",kundeId:"demo-k9",tel:"0171 0000091",anliegen:"Notdienst: FI Backstube löst aus – Teigmaschine ohne Strom",dringend:true,etiketten:["stoerung"],s:{anruf:{wer:P.mp,at:vor(3,-2)},anfrage:{wer:P.mp,at:vor(3,-2)},auftrag:{wer:P.mp,at:vor(3,-2),nr:"N-26-019"},termin:{wer:P.mp,at:vor(3,-2),datum:tag(-3),zeit:"3:15",bis:"5:00",mit:"M. Pevec",mitMails:[P.mp.mail]},ausgefuehrt:{wer:P.mp,at:vor(3,-5)}},zust:{mail:P.mp.mail,name:P.mp.name,at:vor(3,-2),von:P.mp},
      notizen:[{id:"demo-n14a",wer:P.mp,at:vor(3,-3),text:"Anruf Herr Wurm 2:50 Uhr übers Notdienst-Handy. FI 40 A/30 mA der Backstube fällt sofort wieder."},{id:"demo-n14b",wer:P.mp,at:vor(3,-5),text:"Ursache: Feuchtigkeit in der Aufputz-Steckdose der Teigmaschine (Spritzwasser vom Spülbecken). Steckdose gegen IP44 mit Klappdeckel getauscht, Isolation gemessen, FI ausgelöst bei 18 ms. Backstube lief um 4:40 wieder. Notdienstpauschale + 1,5 Std. abrechnen."}]},P.mp,vor(3,-2)),
    r({id:"demo-v13",kundeId:"demo-k8",anliegen:"PV-Anlage 10 kWp mit Speicher und Wallbox-Vorbereitung",etiketten:["pv","angebot"],s:{anruf:{wer:P.bu,at:vor(2)},anfrage:{wer:P.bu,at:vor(2)}},notizen:[{id:"demo-n13",wer:P.bu,at:vor(2),text:"Dach Süd-West, ca. 55 m². Erst nach dem neuen Zählerschrank – dort gleich Platz für den PV-Zähler und den Speicher vorsehen."}]},P.bu,vor(2)),
    r({id:"demo-v15",kundeId:"demo-k10",standortId:"demo-s10b",anliegen:"E-Check Gemeinschaftsanlage (Treppenhaus, Keller, Außenbeleuchtung)",etiketten:["echeck"],s:{anruf:{wer:P.bu,at:vor(5)},anfrage:{wer:P.bu,at:vor(5)},auftrag:{wer:P.bu,at:vor(1),nr:"26-0149"}}},P.bu,vor(5)),
    r({id:"demo-v5",kundeId:"demo-k7",standortId:"demo-s7",anliegen:"Prüfung ortsveränderlicher Geräte Verwaltung (DGUV V3)",s:{anruf:{wer:P.bu,at:vor(14)},anfrage:{wer:P.bu,at:vor(14)},auftrag:{wer:P.bu,at:vor(12),nr:"26-0102"},termin:{wer:P.bu,at:vor(10),datum:tag(-4),zeit:"7:00",mit:"M. Seipp"},ausgefuehrt:{wer:P.ms,at:vor(4)}},zust:{mail:P.ms.mail,name:P.ms.name,at:vor(12),von:P.bu}},P.bu,vor(14))];
  /* Rahmenauftrag des Werks mit Meldungen (Haustechnik, Schichtleitung, Gebäudeservice) */
  const rid="demo-v-rahmen";
  vorgaenge.push(r({id:rid,kundeId:"demo-k7",anliegen:"Elektro-Kleinaufträge 2026",rahmen:true,s:{anruf:{wer:P.bu,at:vor(300)},anfrage:{wer:P.bu,at:vor(300)},auftrag:{wer:P.bu,at:vor(299),nr:"26-0042"}}},P.bu,vor(300)),
    r({id:"demo-m1",typ:"meldung",rahmenId:rid,kundeId:"demo-k7",standortId:"demo-s7",bauteil:"A",ebene:"EG",raum:"Flur A0",text:"Notleuchte über dem Ausgang flackert",melderId:"demo-ml1",status:"offen",gemeldet:vor(0,2),dringend:true,zustAlle:[],zust:null},P.bu,vor(0,2)),
    r({id:"demo-m2",typ:"meldung",rahmenId:rid,kundeId:"demo-k7",standortId:"demo-s7",bauteil:"H",ebene:"Level 1",raum:"Halle 3",anlageId:"demo-an1",text:"Maschine löst beim Aufheizen den Leitungsschutz aus",melderId:"demo-ml2",status:"offen",gemeldet:vor(1),
      zustAlle:[Object.assign({at:vor(1),von:P.bu},P.mp)],zust:Object.assign({at:vor(1),von:P.bu},P.mp)},P.bu,vor(1)),
    r({id:"demo-m3",typ:"meldung",rahmenId:rid,kundeId:"demo-k7",standortId:"demo-s7",bauteil:"A",ebene:"1. OG",raum:"A 1.08 WC Damen",text:"Licht geht nicht",melderId:"demo-ml1",status:"spaeter",gemeldet:vor(3),todo:"EVG ausbauen, LED-Ersatzmodul einsetzen",mitbringen:"1 Stück LED-Ersatzmodul 1500 mm",mitLager:true,
      zustAlle:[Object.assign({at:vor(2),von:P.bu},P.ms)],zust:Object.assign({at:vor(2),von:P.bu},P.ms)},P.bu,vor(3)),
    r({id:"demo-m4",typ:"meldung",rahmenId:rid,kundeId:"demo-k7",standortId:"demo-s7",bauteil:"H",ebene:"EG",raum:"Halle 1",text:"Hallenlicht Gang 2 bleibt aus, Bewegungsmelder prüfen",melderId:"demo-ml2",status:"ohne",gemeldet:vor(5),notiz:"Vor Ort alles in Ordnung – Melder war durch eine Palette verdeckt",zeit:0.25,fertig:{wer:P.mp,at:vor(4)}},P.bu,vor(5)));
  const anforderungen=[
    r({id:"demo-a1",baustelleId:"demo-b1",eintragId:"",pos:[{t:"NYM-J 5×6",q:25,u:"m"},{t:"MDT Taster BE-TA55P4.02",q:3,u:"Stück"},{t:"Wago 221-415",q:2,u:"Pck"}],notiz:"",status:"angefordert",statusAm:vor(0,3),statusVon:P.ab},P.ab,vor(0,3)),
    r({id:"demo-a2",baustelleId:"demo-b2",eintragId:"",pos:[{t:"NYY-J 5×25",q:60,u:"m"},{t:"Kabelrinne 300 mm",q:24,u:"m"},{t:"Hager LS C80 3-polig",q:2,u:"Stück"}],notiz:"",status:"bestellt",statusAm:vor(0,20),statusVon:P.bu},P.ms,vor(1)),
    r({id:"demo-a3",baustelleId:"",eintragId:"",pos:[{t:"Isolierband schwarz",q:10,u:"Stück"}],notiz:"Fürs Lager",status:"angefordert",statusAm:vor(2),statusVon:P.mp},P.mp,vor(2)),
    r({id:"demo-a4",baustelleId:"",meldungId:"demo-v9",eintragId:"",pos:[{t:"Hager Zählerschrank ZB33SET 3 Felder mit APZ",q:1,u:"Stück"},{t:"NYY-J 5×16",q:8,u:"m"},{t:"Hager SLS-Schalter 35 A",q:2,u:"Stück"}],notiz:"Für Schmidt, Termin steht",status:"bestellt",statusAm:vor(1),statusVon:P.bu},P.ai,vor(2))];
  /* EVSE: Wallbox Kessler (fertig), Ladepark Mitarbeiterparkplatz Nordhang – Erstprüfung mit Mangel vor einem Jahr, jetzt überfällig;
     neuer Besucherparkplatz mit zwei Ladepunkten – Erstprüfung läuft heute */
  const pr=(id,k,s,lp,art,datum,naechste,pdf,wer,t)=>r({id,kundeId:k,standortId:s,ladeparkId:lp,p:{datum,art,auftragsnr:"",pruefer:wer.name},a:{naechste,sigP:pdf?"x":""},demoV:2,s:(DEMO_WB[id]||[0]).map(()=>({lps:1})),pdfAblage:pdf?"demo.pdf":"",zst:pdf?"ok":"wip"},wer,t);
  const pruefungen=[
    pr("demo-p6","demo-k6","","","Erstprüfung",tag(-20),tag(1440),true,P.mp,vor(20)),
    pr("demo-p7","demo-k7","demo-s7","demo-lp1","Erstprüfung",tag(-370),tag(-5),true,P.ms,vor(370)),
    pr("demo-p1","demo-k7","demo-s7","demo-lp2","Erstprüfung",tag(0),"",false,P.mp,vor(0,2))];
  /* Bibliothek: zu jeder Beispiel-Prüfung mit PDF ein Eintrag – so zeigt die Demo die Ordner in allen Apps */
  const protokolle=pruefungen.filter(x=>x.pdfAblage).map(x=>{ const k=kunden.find(y=>y.id===x.kundeId), s=standorte.find(y=>y.id===x.standortId), l=ladeparks.find(y=>y.id===x.ladeparkId);
    return r({id:"demo-pb-"+x.id,app:"evse",bib:"pdf",pfad:"demo.pdf",pruefungId:x.id,kundeId:x.kundeId,standortId:x.standortId||"",name:"Prüfprotokoll "+x.p.datum,titel:[k&&k.name,s&&s.name,l&&l.name].filter(Boolean).join(" · "),
      datum:x.p.datum,art:x.p.art,pruefer:x.p.pruefer,ergebnis:"ok",von:x.createdBy},x.createdBy,x.created); });
  protokolle.forEach(x=>{ if(x.pruefungId==="demo-p7"){ x.ergebnis="bad"; x.maengel=true; } });
  protokolle.push(
    r({id:"demo-pb-b1",app:"baustelle",bib:"baustellen",pfad:"demo.pdf",kundeId:"demo-k6",baustelleId:"demo-b1",name:"Aufnahme Kessler Ausbau Dachgeschoss",titel:"Jonas Kessler · Ausbau Dachgeschoss",datum:tag(-15),art:"Aufnahmeprotokoll",auftragsnr:"A-26117",von:P.ai},P.ai,vor(15)),
    r({id:"demo-pb-b2",app:"baustelle",bib:"baustellen",pfad:"demo.pdf",kundeId:"demo-k7",standortId:"demo-s7",baustelleId:"demo-b2",name:"Aufnahme Nordhang Halle 4",titel:"Kunststoffwerk Nordhang GmbH · Halle 4 – Anschluss zwei Spritzgießmaschinen",datum:tag(-11),art:"Aufnahmeprotokoll",auftragsnr:"26-0108",von:P.ms},P.ms,vor(11)));
  /* Notizen: für die ganze Firma, für bestimmte Personen, ein Whiteboard */
  const nid=(()=>{ let i=0; return ()=>"demo-nb"+(++i); })();
  const notizen=[
    r({id:"demo-n-firma1",titel:"Wichtig für alle",sicht:"firma",personen:[],baustelleId:"",bloecke:[{id:nid(),typ:"text",text:"Lagerschlüssel hängt ab sofort im Büro am Brett. Fahrzeuge bitte abends volltanken."},
      {id:nid(),typ:"check",items:[{id:nid(),t:"Fahrzeugcheck Montag",ok:true},{id:nid(),t:"Prüfgeräte zur Kalibrierung (Wiha MFT one)",ok:false},{id:nid(),t:"Leiter Sprinter 2 tauschen",ok:false}]}]},P.bu,vor(1,4)),
    r({id:"demo-n-firma2",titel:"Ablauf Wallbox-Prüfung",sicht:"firma",personen:[],baustelleId:"",bloecke:[{id:nid(),typ:"liste",items:[{id:nid(),t:"Sichtprüfung und Typenschild"},{id:nid(),t:"Isolationswiderstand"},{id:nid(),t:"Schutzleiterwiderstand"},{id:nid(),t:"RCD Typ A + DC 6 mA"},{id:nid(),t:"Funktionstest mit FEV300"}]}]},P.mp,vor(6)),
    r({id:"demo-n-pers1",titel:"Kessler – Dachgeschoss",sicht:"personen",personen:[P.mp.mail,P.ab.mail],baustelleId:"demo-b1",bloecke:[{id:nid(),typ:"text",text:"Schlüsselsafe an der Garage, Code im Büro. Herr Kessler ist ab 16 Uhr da – Lage der Dosen im Studio mit ihm abstimmen."}]},P.ai,vor(2)),
    r({id:"demo-n-board",titel:"Planung KW",sicht:"firma",personen:[],board:true,baustelleId:"",bloecke:[{id:nid(),typ:"zeichnung",format:"board",raster:"punkte",striche:[
      {t:"zettel",c:"#FFE58A",p:[0,0,240,170],s:"Mo/Di\nKessler\nDG Leitungen",fs:26},
      {t:"zettel",c:"#F8BBD0",p:[280,0,520,170],s:"Mi\nNordhang\nHalle 4 Rinne",fs:26},
      {t:"zettel",c:"#B3E5FC",p:[560,0,800,170],s:"Do\nNordhang\nLadepark prüfen",fs:26},
      {t:"zettel",c:"#C8E6C9",p:[280,220,520,390],s:"Material\nbis Di bestellen",fs:26}]}]},P.ai,vor(0,6))];
  /* Dokumente und Fotos in den Kundenablagen (Inhalt wird beim Öffnen erzeugt) */
  const dateien=[
    r({id:"demo-d8a",bezugKind:"kunden",bezugId:"demo-k8",name:"Angebot Zählerschrank Schmidt.pdf",typ:"application/pdf",groesse:51200,demoArt:"angebot",demoAng:"schmidt"},P.bu,vor(11)),
    r({id:"demo-d8b",bezugKind:"kunden",bezugId:"demo-k8",name:"Alter Zählerschrank Keller.jpg",typ:"image/jpeg",groesse:142000,demoArt:"uv"},P.ai,vor(13)),
    r({id:"demo-d9a",bezugKind:"kunden",bezugId:"demo-k9",name:"Rahmenvereinbarung Notdienst Bäckerei Wurm.pdf",typ:"application/pdf",groesse:38400,demoArt:"angebot",demoAng:"wurm"},P.bu,vor(200)),
    r({id:"demo-d1b",bezugKind:"kunden",bezugId:"demo-k7",name:"Angebot LED-Hallenbeleuchtung Halle 2.pdf",typ:"application/pdf",groesse:48200,demoArt:"angebot"},P.bu,vor(5)),
    r({id:"demo-d2b",bezugKind:"standorte",bezugId:"demo-s7",name:"NSHV Werk Rommelsdorf.jpg",typ:"image/jpeg",groesse:182000,demoArt:"zaehler"},P.ms,vor(13)),
    r({id:"demo-d3b",bezugKind:"standorte",bezugId:"demo-s7",name:"Notleuchte Flur A0.jpg",typ:"image/jpeg",groesse:121000,demoArt:"leuchte"},P.ab,vor(1)),
    r({id:"demo-d4b",bezugKind:"standorte",bezugId:"demo-s7",name:"Übersichtsschaltplan UV-A1.pdf",typ:"application/pdf",groesse:63000,demoArt:"schaltplan"},P.bu,vor(30)),
    r({id:"demo-d5b",bezugKind:"kunden",bezugId:"demo-k6",name:"Zählerschrank Technikraum.jpg",typ:"image/jpeg",groesse:150000,demoArt:"uv"},P.mp,vor(20))];
  /* Firmentermine (Kalender der Übersicht): für alle sichtbar */
  const jahr=new Date().getFullYear(), d6=`${jahr}-12-06`, mo=(()=>{ const x=new Date(); x.setHours(0,0,0,0); x.setDate(x.getDate()-((x.getDay()+6)%7)); return x; })(), iso=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
  const termine=[r({id:"demo-ft1",t:"Weihnachtsfeier",von:`${d6}T00:00`,bis:`${jahr}-12-07T00:00`,ganz:true,ort:"Gasthaus zur Post, Waldbröl",notiz:"Ab 18 Uhr, Partner sind eingeladen.",fuer:"alle"},P.bu,vor(20)),
    r({id:"demo-ft2",t:"Teambesprechung",von:`${iso(new Date(mo.getTime()+4*864e5))}T07:00`,bis:`${iso(new Date(mo.getTime()+4*864e5))}T07:45`,ganz:false,ort:"Werkstatt",notiz:"Wochenplanung KW",fuer:"alle"},P.bu,vor(3))];
  return {kunden,standorte,ladeparks,baustellen,eintraege,vorgaenge,anforderungen,pruefungen,protokolle,notizen,dateien,gebaeude:[...H.gebaeude,...W.gebaeude],echecks:H.echecks,anlagen:[...H.anlagen,...W.anlagen],termine};
}
/* Verteiler im Schema der Verteilerlegende: je RCD eine neue Reihe (12 TE), RCD = F Reihe.0, seine Automaten F Reihe.0.n;
   reicht eine Gruppe über 12 TE, zählt die nächste Gruppe entsprechend weiter. Kreise ohne RCD stehen am Ende unter einer Überschrift. */
function demoVtSchema(vId,rcds,sks,teile,ohneTitel){ let pos=0, r=0; const n=12, te=s=>+s.pole===3?3:1;
  rcds.filter(x=>x.vId===vId).forEach((rc,i)=>{ r++; const kids=sks.filter(s=>s.vId===vId&&s.rcdId===rc.id), breit=4+kids.reduce((a,s)=>a+te(s),0);
    Object.assign(rc,{nr:`F ${r}.0`,pos:pos++}); if(i) rc.umbruch=true;
    kids.forEach((s,k)=>Object.assign(s,{nr:`F ${r}.0.${k+1}`,pos:pos++}));
    r+=Math.ceil(breit/n)-1; });
  const ohne=sks.filter(s=>s.vId===vId&&!s.rcdId);
  if(ohne.length){ r++; teile.push({id:vId+"-gr-ohne",vId,art:"gr",kz:"",bez:ohneTitel,schutz:"",pos:pos++}); ohne.forEach((s,k)=>Object.assign(s,{nr:`F ${r}.${k+1}`,pos:pos++},k?{}:{umbruch:true})); } }
/* Industriekunde Kunststoffwerk Nordhang (erfunden): Werk Rommelsdorf am Hang – Bauteil A Verwaltung (EG, 1. OG, 2. OG), Bauteil H Produktion
   (Hallen 1, 2, 4 unten, Halle 3 auf Level 1), Außenanlagen mit Ladepark. NSHV hinter dem Trafo, je Etage und Halle ein Unterverteiler,
   Maschinen mit Versorgungsweg und Prüffrist. Zweiter Standort: Lager Elsenroth. */
function demoWerk(r,P,vor,tag){
  const kunde=r({id:"demo-k7",art:"industrie",name:"Kunststoffwerk Nordhang GmbH",kdnr:"D-1007",strasse:"Am Werk 1",plz:"51545",ort:"Waldbröl",tel:"02291 900700",mail:"technik@nordhang.example",
    kontakte:[{id:"demo-c7",name:"Herr Albers",rolle:"Haustechnik",tel:"0171 0000071"},{id:"demo-c9",name:"Herr Schäfer",rolle:"Produktionsleitung",tel:"0171 0000073"},{id:"demo-c8",name:"Frau Yilmaz",rolle:"Einkauf",mail:"einkauf@nordhang.example"}],ansprech:"Herr Albers",
    melder:[{id:"demo-ml1",name:"Herr Becker",firma:"FM-Dienstleister Gebäudeservice",tel:"0171 0000072"},{id:"demo-ml2",name:"Schichtleitung",firma:"Produktion"}],
    notiz:"Spritzgießbetrieb im Dreischichtbetrieb, rund 180 Mitarbeiter. Werk Rommelsdorf: Verwaltung (Bauteil A), Produktion (Bauteil H, Hallen 1–4), Trafostation 1000 kVA, Ladepark für Mitarbeiter. Zweiter Standort: Lager Elsenroth. Anmeldung immer beim Pförtner."},P.bu,vor(400));
  const standorte=[r({id:"demo-s7",kundeId:"demo-k7",name:"Werk Rommelsdorf",strasse:"Am Werk 1",plz:"51545",ort:"Waldbröl"},P.bu,vor(400)),
    r({id:"demo-s8",kundeId:"demo-k7",name:"Lager Elsenroth",strasse:"Lagerweg 3",plz:"51647",ort:"Gummersbach"},P.bu,vor(400))];
  const ladeparks=[r({id:"demo-lp1",standortId:"demo-s7",name:"Mitarbeiterparkplatz",notiz:"4 Ladepunkte mit je 22 kW und Lastmanagement, versorgt aus der UV Ladepark (NSHV Q 16)."},P.bu,vor(420)),
    r({id:"demo-lp2",standortId:"demo-s7",name:"Besucherparkplatz",notiz:"2 Ladepunkte mit je 22 kW, neu – ebenfalls aus der UV Ladepark."},P.bu,vor(14))];
  const id=x=>"n-"+x, L15="NYM-J 3×1,5", L25="NYM-J 3×2,5";
  const ET=[["a0","EG","0",0,"a",["A 0.01 Empfang","A 0.02 Besprechung","A 0.03 Kantine","A 0.04 Küche","A 0.05 WC","A 0.06 Serverraum","A 0.07 Technik","A 0.08 NSHV-Raum","Flur A0"]],
    ["a1","1. OG","1",1,"a",["A 1.01 Geschäftsführung","A 1.02 Sekretariat","A 1.03 Einkauf","A 1.04 Vertrieb","A 1.05 Buchhaltung","A 1.06 Besprechung","A 1.07 Teeküche","A 1.08 WC Damen","A 1.09 WC Herren","A 1.10 Technik","Flur A1"]],
    ["a2","2. OG","2",2,"a",["A 2.01 Konstruktion","A 2.02 Qualitätssicherung","A 2.03 Messraum","A 2.04 Schulung","Flur A2"]],
    ["h0","EG","0",0,"h",["Halle 1","Halle 2","Halle 4 (Erweiterung)","Werkzeugbau","Kompressorraum","Versand"]],
    ["h1","Level 1","1",1,"h",["Halle 3","Materialsilo","Kühlwasser"]],
    ["x","Außenanlagen","",0,"",["Mitarbeiterparkplatz","Hof"]]];
  const R={}; const etagen=ET.map(([k,name,kurz,ebene,bt,L])=>({id:id("e-"+k),name,kurz,ebene,...(bt?{bauteilId:id("bt-"+bt)}:{}),raeume:L.map((n,i)=>{ const rid=id(`r-${k}-${i+1}`); R[n]=rid; return {id:rid,name:n,...(bt?{bauteilId:id("bt-"+bt)}:{})}; })}));
  const raum=n=>{ if(!R[n]) throw new Error("Demo-Raum fehlt: "+n); return R[n]; };
  const V=(k,name,rm,von,ab)=>({id:id("v-"+k),name,raumId:raum(rm),vonVId:von?id("v-"+von):"",vonAbgang:ab||""});
  const verteiler=[V("nshv","NSHV","A 0.08 NSHV-Raum"),V("a0","UV-A0","A 0.07 Technik","nshv","Q 2"),Object.assign(V("a1","UV-A1","A 1.10 Technik","nshv","Q 3"),{reihen:4}),V("a2","UV-A2","Flur A2","nshv","Q 4"),
    V("h01","UV-H0-01","Halle 1","nshv","Q 10"),V("h02","UV-H0-02","Halle 2","nshv","Q 11"),V("h13","UV-H1-03","Halle 3","nshv","Q 12"),V("h04","UV-H0-04","Halle 4 (Erweiterung)","nshv","Q 14"),
    V("sk","Steuerschrank M-17.1","Halle 3","h13","Q 3"),V("lp","UV Ladepark","Mitarbeiterparkplatz","nshv","Q 16")];
  /* Legende: Abgänge ohne RCD als „Q n“ unter Überschriften, RCD-Gruppen als F Reihe.0 / F Reihe.0.n */
  const stromkreise=[], rcds=[], vtTeile=[], stellen=[], pos={}, ord={}; let si=0;
  const nx=v=>(pos[v]=(pos[v]||0)+1)-1;
  const stelle=(skId,[rm,art,fach,lage])=>{ const raumId=raum(rm); ord[raumId]=(ord[raumId]||0)+1; stellen.push({id:id("st-"+(++si)),raumId,ord:ord[raumId],art,fach,lage,skId}); };
  const gr=(v,titel)=>{ const p=nx(v); vtTeile.push({id:id(`gr-${v}-${p}`),vId:id("v-"+v),art:"gr",kz:"",bez:titel,schutz:"",pos:p}); };
  const q=(v,L)=>L.forEach(([nr,bez,schutz,leitung,pole,laenge],i)=>stromkreise.push({id:id(`sk-${v}-q${nr}`),vId:id("v-"+v),nr:"Q "+nr,bez,schutz,pole:pole||3,rcdId:"",leitung,...(laenge?{laenge}:{}),pos:nx(v),...(i?{}:{umbruch:true})}));
  const fi=(v,reihe,typ,In,kids,neu)=>{ const rc={id:id(`r-${v}-${reihe}`),vId:id("v-"+v),nr:`F ${reihe}.0`,typ,in:String(In),idn:"30",pos:nx(v),...(neu?{umbruch:true}:{})}; rcds.push(rc);
    kids.forEach(([bez,schutz,leitung,pole,St],k)=>{ const s={id:id(`sk-${v}-${reihe}-${k+1}`),vId:rc.vId,nr:`F ${reihe}.0.${k+1}`,bez,schutz,rcdId:rc.id,leitung,pos:nx(v),...(pole===3?{pole:3}:{})}; stromkreise.push(s); (St||[]).forEach(x=>stelle(s.id,x)); }); };
  const ohne=(v,reihe,L)=>{ gr(v,"Ohne RCD"); L.forEach(([bez,schutz,leitung,pole,St],k)=>{ const s={id:id(`sk-${v}-o${k+1}`),vId:id("v-"+v),nr:`F ${reihe}.${k+1}`,bez,schutz,rcdId:"",leitung,pos:nx(v),...(pole===3?{pole:3}:{}),...(k?{}:{umbruch:true})}; stromkreise.push(s); (St||[]).forEach(x=>stelle(s.id,x)); }); };
  /* NSHV: Abgänge mit NH-Sicherungslasttrennschaltern */
  gr("nshv","Verwaltung"); q("nshv",[[1,"Blindleistungskompensation 250 kvar","NH 400 A","NYY-J 4×185 SM",3,8],[2,"UV-A0 Verwaltung EG","NH 63 A","NYY-J 5×16",3,22],[3,"UV-A1 Verwaltung 1. OG","NH 63 A","NYY-J 5×16",3,31],[4,"UV-A2 Verwaltung 2. OG","NH 63 A","NYY-J 5×16",3,38],[5,"Serverraum (USV)","NH 35 A","NYY-J 5×10",3,14]]);
  gr("nshv","Produktion"); q("nshv",[[10,"UV-H0-01 Halle 1","NH 250 A","NYY-J 4×120 SM",3,64],[11,"UV-H0-02 Halle 2","NH 250 A","NYY-J 4×120 SM",3,82],[12,"UV-H1-03 Halle 3","NH 315 A","NYY-J 4×185 SM",3,105],[13,"Kompressorstation","NH 125 A","NYY-J 5×35",3,46],[14,"UV-H0-04 Halle 4 (neu)","NH 250 A","NYY-J 4×120 SM",3,118],[15,"Kaltwassersatz","NH 100 A","NYY-J 5×25",3,96]]);
  gr("nshv","Außen"); q("nshv",[[16,"UV Ladepark","NH 160 A","NAYY-J 4×95 SE",3,140],[17,"Reserve","NH 160 A",""]]);
  /* UV-A1: Büros im 1. OG – drei RCD-Gruppen, dazu Netzwerk und KNX ohne RCD */
  fi("a1",1,"A",40,[["Licht Büros A 1.01–1.05","B10",L15,1,["A 1.01 Geschäftsführung","A 1.02 Sekretariat","A 1.03 Einkauf","A 1.04 Vertrieb","A 1.05 Buchhaltung"].map(n=>[n,"licht",1,"Decke"])],
    ["Steckdosen Geschäftsführung, Sekretariat","B16",L25,1,[["A 1.01 Geschäftsführung","sd",3,"Schreibtisch"],["A 1.01 Geschäftsführung","sd",2,"Besprechungstisch"],["A 1.02 Sekretariat","sd",3,"Schreibtisch"],["A 1.02 Sekretariat","sd",2,"Drucker"]]],
    ["Steckdosen Einkauf","B16",L25,1,[["A 1.03 Einkauf","sd",3,"Arbeitsplatz 1"],["A 1.03 Einkauf","sd",3,"Arbeitsplatz 2"]]],
    ["Steckdosen Vertrieb","B16",L25,1,[["A 1.04 Vertrieb","sd",3,"Arbeitsplatz 1"],["A 1.04 Vertrieb","sd",3,"Arbeitsplatz 2"],["A 1.04 Vertrieb","sd",3,"Arbeitsplatz 3"]]]]);
  fi("a1",2,"A",40,[["Steckdosen Buchhaltung","B16",L25,1,[["A 1.05 Buchhaltung","sd",3,"Arbeitsplatz 1"],["A 1.05 Buchhaltung","sd",3,"Arbeitsplatz 2"]]],
    ["Besprechung Medientechnik","B16",L25,1,[["A 1.06 Besprechung","sd",3,"Medientisch"],["A 1.06 Besprechung","sd",2,"Display"]]],
    ["Teeküche Arbeitsfläche","B16",L25,1,[["A 1.07 Teeküche","sd",2,"Arbeitsfläche"],["A 1.07 Teeküche","sd",2,"Arbeitsfläche"]]],
    ["Teeküche Geschirrspüler, Kühlschrank","B16",L25,1,[["A 1.07 Teeküche","sd",1,"Geschirrspüler"],["A 1.07 Teeküche","sd",1,"Kühlschrank"]]]],true);
  fi("a1",3,"A",40,[["Licht Flur, Besprechung, Teeküche, WC","B10",L15,1,["A 1.06 Besprechung","A 1.07 Teeküche","A 1.08 WC Damen","A 1.09 WC Herren","Flur A1"].map(n=>[n,"licht",1,"Decke"])],
    ["Steckdosen Flur (Reinigung)","B16",L25,1,[["Flur A1","sd",1,"bei A 1.02"],["Flur A1","sd",1,"bei A 1.06"]]],
    ["Händetrockner WC","B16",L25,1,[["A 1.08 WC Damen","fest",1,"Händetrockner"],["A 1.09 WC Herren","fest",1,"Händetrockner"]]]],true);
  ohne("a1",4,[["Netzwerkschrank 1. OG","B16",L25,1,[["A 1.10 Technik","sd",2,"Netzwerkschrank"]]],["KNX-Spannungsversorgung, DALI-Gateway","B6",L15,1,[["A 1.10 Technik","fest",1,"KNX/DALI"]]]]);
  /* UV-H1-03: Halle 3 mit Maschinenabgängen, Licht und einer RCD-Gruppe Typ B für die CEE-Steckdosen */
  gr("h13","Maschinen"); q("h13",[[1,"Hallenkran KR-10","C32","Schleifleitung"],[3,"Spritzgießmaschine M-17.1","C63","NYY-J 5×16",3,28],[4,"Granulattrockner M-17.2","C16","NYY-J 5×2,5",3,26],[5,"Spritzgießmaschine M-17.3","C80","NYY-J 5×25",3,34],[6,"Temperiergerät M-17.4","C20","NYY-J 5×4",3,33],[7,"Entnahmeroboter M-17.3","C16","NYY-J 5×2,5",3,35]]);
  gr("h13","Beleuchtung"); q("h13",[[2,"Hallenbeleuchtung LED","C16","NYM-J 5×2,5",3,60]]);
  fi("h13",4,"B",63,[["CEE-Steckdosen 32 A","C32","NYM-J 5×6",3,[["Halle 3","fest",1,"CEE 32 A Stütze C4"],["Halle 3","fest",1,"CEE 32 A Stütze C8"]]],["Steckdosen Werkbank","B16",L25,1,[["Halle 3","sd",3,"Werkbank"]]]],true);
  /* UV-H0-04: neu für Halle 4 (Baustelle läuft) */
  gr("h04","Maschinen"); q("h04",[[1,"Spritzgießmaschine M-17.5","C80","NYY-J 5×25",3,22],[2,"Spritzgießmaschine M-17.6","C80","NYY-J 5×25",3,27],[3,"Hallenbeleuchtung Halle 4","C16","NYM-J 5×2,5",3,45]]);
  /* UV Ladepark: je Ladepunkt eigener RCD und LS, dazu das Lastmanagement */
  [1,2,3,4].forEach(n=>fi("lp",n,"A",40,[[`Ladepunkt ${n} – Mitarbeiter Platz ${n}`,"C32","NYY-J 5×10",3,[["Mitarbeiterparkplatz","fest",1,`Wallbox Platz ${n}`]]]],n>1));
  [1,2].forEach(n=>fi("lp",4+n,"A",40,[[`Ladepunkt B${n} – Besucher`,"C32","NYY-J 5×10",3,[["Mitarbeiterparkplatz","fest",1,`Wallbox Besucher B${n}`]]]],true));
  ohne("lp",7,[["Lastmanagement, Router","B6",L15,1,[["Mitarbeiterparkplatz","fest",1,"Lastmanagement-Controller"]]]]);
  const VT={nshv:["NH4WR1",true,-400,P.mp],a0:["NH4WA0",true,-400,P.mp],a1:["NH4WA1",true,-30,P.mp],a2:["NH4WA2",true,-400,P.mp],h01:["NH4H01",true,-300,P.ms],h02:["NH4H02",true,-300,P.ms],h13:["NH4H13",true,-60,P.mp],h04:["NH4H04",false,-1,P.ms],sk:["",true,-60,P.mp],lp:["NH4WLP",true,-418,P.mp]};
  verteiler.forEach(v=>{ const [qr,fertig,t,wer]=VT[v.id.slice(4)]; Object.assign(v,{...(qr?{qr}:{}),netz:"TN-S | 230/400 V",fertig,stand:tag(t),ersteller:wer.name}); });
  Object.assign(verteiler[0],{vplan:{nr:"NH-E-100",index:"C",anl:"Werk Rommelsdorf, Trafostation 1000 kVA",ort:"Bauteil A, NSHV-Raum A 0.08",esp:{q:"trafo",netz:"TN-S",in:"1600",leitung:"4 × NYY-J 1×240 SM je Leiter",m:"6"}}});
  /* Abgänge, die einen Unterverteiler speisen (vp.uv) – daraus ergibt sich das Strangschema von selbst */
  Object.entries({"nshv-q2":"a0","nshv-q3":"a1","nshv-q4":"a2","nshv-q10":"h01","nshv-q11":"h02","nshv-q12":"h13","nshv-q14":"h04","nshv-q16":"lp","h13-q3":"sk"}).forEach(([sk,v])=>{ const x=stromkreise.find(s=>s.id===id("sk-"+sk)); if(x) x.vp={uv:id("v-"+v)}; });
  const gW=r({id:"g-demo-s7",demoV:2,ortId:"demo-s7",bauteile:[{id:id("bt-a"),name:"A",kurz:"A"},{id:id("bt-h"),name:"H",kurz:"H"}],etagen,verteiler,rcds,stromkreise,vtTeile,stellen,schraenke:[],dosen:[]},P.mp,vor(30));
  const gL=r({id:"g-demo-s8",ortId:"demo-s8",bauteile:[],etagen:[{id:"n8-e-l",name:"Lagerhalle",kurz:"",raeume:[{id:"n8-r-1",name:"Lagerhalle"},{id:"n8-r-2",name:"Laderampe"}]}],
    verteiler:[{id:"n8-v-l",name:"UV Lager",raumId:"n8-r-1",vonVId:"",vonAbgang:"",netz:"TN-C-S | 230/400 V",fertig:true,stand:tag(-500),ersteller:P.ms.name}],rcds:[],stromkreise:[],stellen:[],schraenke:[],dosen:[]},P.ms,vor(60));
  /* Maschinen und Anlagen: Versorgungsweg (Verteiler › Abgang), Prüffrist 12 Monate – einige bald fällig, zwei überfällig */
  const bt=k=>id("bt-"+k), et=k=>id("e-"+k), vv=k=>id("v-"+k);
  const A=(aid,o,wer,t)=>r(Object.assign({id:aid,ortId:"demo-s7",kundeId:"demo-k7",spannung:"400",fristM:12,pruefungen:[],aenderungen:[]},o),wer||P.mp,vor(t||200));
  const pf=(pid,t,erg,notiz,wer)=>[{id:pid,datum:tag(-t),erg,...(notiz?{notiz}:{}),wer:wer||P.mp}];
  const H3={bauteilId:bt("h"),etageId:et("h1"),raum:"Halle 3",vId:vv("h13")}, H1={bauteilId:bt("h"),etageId:et("h0"),raum:"Halle 1",vId:vv("h01")};
  const anlagen=[
    A("demo-an1",{nr:"M-17.1",bez:"Spritzgießmaschine",hersteller:"Arburg",typ:"Allrounder 570 A",baujahr:"2018",leistung:"45",...H3,abgang:"Q 3",absicherung:"C63",zuleitung:"NYY-J 5×16 mm²",schrankVId:vv("sk"),
      pruefungen:pf("demo-an1-p",300,"ok","nach DIN EN 60204-1 (VDE 0113-1)"),aenderungen:[{id:"demo-an1-a",at:vor(40),datum:tag(-40),was:"Not-Halt-Kreis um zweite Schutztür erweitert",warum:"Umbau durch den Hersteller",wer:P.mp}]}),
    A("demo-an2",{nr:"M-17.2",bez:"Granulattrockner",hersteller:"Motan",typ:"LUXOR 120",baujahr:"2018",leistung:"9",...H3,abgang:"Q 4",absicherung:"C16",zuleitung:"NYY-J 5×2,5 mm²",pruefungen:pf("demo-an2-p",300,"ok")}),
    A("demo-an7",{nr:"M-17.3",bez:"Spritzgießmaschine",hersteller:"Engel",typ:"victory 200",baujahr:"2021",leistung:"55",...H3,abgang:"Q 5",absicherung:"C80",zuleitung:"NYY-J 5×25 mm²",pruefungen:pf("demo-an7-p",342,"ok","mit Entnahmeroboter")}),
    A("demo-an8",{nr:"M-17.4",bez:"Temperiergerät",hersteller:"Regloplas",typ:"150smart",baujahr:"2021",leistung:"12",...H3,abgang:"Q 6",absicherung:"C20",zuleitung:"NYY-J 5×4 mm²",pruefungen:pf("demo-an8-p",342,"ok")}),
    A("demo-an5",{nr:"KR-10",bez:"Hallenkran 10 t",hersteller:"Demag",baujahr:"2012",...H3,abgang:"Q 1",absicherung:"C32",zuleitung:"Schleifleitung",
      pruefungen:pf("demo-an5-p",330,"ok","UVV-Prüfung zusammen mit dem Kranservice"),aenderungen:[{id:"demo-an5-a",at:vor(150),datum:tag(-150),was:"Funkfernsteuerung nachgerüstet",warum:"Wunsch der Produktion",wer:P.ai}]}),
    A("demo-an9",{nr:"M-11.1",bez:"Spritzgießmaschine",hersteller:"Engel",typ:"e-mac 180",baujahr:"2020",leistung:"30",...H1,abgang:"Q 1",absicherung:"C50",zuleitung:"NYY-J 5×10 mm²",pruefungen:pf("demo-an9-p",200,"ok")}),
    A("demo-an10",{nr:"M-11.2",bez:"Spritzgießmaschine",hersteller:"KraussMaffei",typ:"CX 160",baujahr:"2016",leistung:"37",...H1,abgang:"Q 2",absicherung:"C63",zuleitung:"NYY-J 5×16 mm²",
      pruefungen:pf("demo-an10-p",395,"maengel","Isolationswert Heizband Zone 4 grenzwertig – Heizband getauscht",P.ms)},P.ms),
    A("demo-an4",{nr:"K-1",bez:"Druckluftkompressor",hersteller:"Kaeser",typ:"ASD 40",baujahr:"2015",leistung:"22",bauteilId:bt("h"),etageId:et("h0"),raum:"Kompressorraum",vId:vv("nshv"),abgang:"Q 13",absicherung:"NH 125 A",zuleitung:"NYY-J 5×35 mm²",
      pruefungen:pf("demo-an4-p",380,"maengel","Schutzleiterverbindung am Motor nachgezogen",P.ms)},P.ms),
    A("demo-an11",{nr:"KW-1",bez:"Kaltwassersatz",hersteller:"Hyfra",typ:"Sunwind 120",baujahr:"2019",leistung:"48",bauteilId:bt("h"),etageId:et("h1"),raum:"Kühlwasser",vId:vv("nshv"),abgang:"Q 15",absicherung:"NH 100 A",zuleitung:"NYY-J 5×25 mm²",pruefungen:pf("demo-an11-p",120,"ok")}),
    A("demo-an12",{nr:"M-17.5",bez:"Spritzgießmaschine (neu)",hersteller:"Arburg",typ:"Allrounder 720 A",baujahr:"2026",leistung:"75",bauteilId:bt("h"),etageId:et("h0"),raum:"Halle 4 (Erweiterung)",vId:vv("h04"),abgang:"Q 1",absicherung:"C80",zuleitung:"NYY-J 5×25 mm²"},P.ms,10),
    A("demo-an6",{ortId:"demo-s8",nr:"RBG-1",bez:"Regalbediengerät",hersteller:"Jungheinrich",etageId:"n8-e-l",raum:"Lagerhalle",vId:"n8-v-l",abgang:"Q 4",absicherung:"C25",pruefungen:pf("demo-an6-p",200,"ok",null,P.ms)},P.ms),
    A("demo-an3",{ortId:"demo-s8",nr:"M-17.1",bez:"Hubtor Lager",hersteller:"Hörmann",etageId:"n8-e-l",raum:"Laderampe",vId:"n8-v-l",abgang:"Q 2",absicherung:"C10",pruefungen:pf("demo-an3-p",400,"ok",null,P.ms)},P.ms)];
  return {kunde,standorte,ladeparks,gebaeude:[gW,gL],anlagen}; }
/* Privatkunde Jonas Kessler (erfunden), Haus „Am Sonnenhang“: Einfamilienhaus mit vier Geschossen – KG (ausgebaut), EG, OG, DG – und Garage auf EG-Ebene.
   Zählerschrank/HV mit Hausanschluss und großem Serverschrank im Technikraum (KG), Unterverteilungen EG, Garage und OG/DG, Mini-Verteiler im DG.
   PV mit Speicher, Wärmepumpe (§ 14a), Wallbox, KNX in allen Räumen (zwei Linien), Glasfaser. Das DG wird gerade ausgebaut (Baustelle).
   Dazu eine laufende Installationsprüfung (E-CHECK) und eine laufende Netzwerkprüfung mit ein paar typischen Fehlern. */
function demoHaus(r,P,vor,tag){
  const kunde=r({id:"demo-k6",art:"privat",anrede:"herr",vorname:"Jonas",nachname:"Kessler",name:"Jonas Kessler",kdnr:"D-1006",strasse:"Am Sonnenhang 1",plz:"51545",ort:"Waldbröl",tel:"0171 0000016",mail:"j.kessler@mail.example",
    kontakte:[{id:"demo-c6k",name:"Jonas Kessler",rolle:"Eigentümer",tel:"0171 0000016"},{id:"demo-c6l",name:"Lea Kessler",rolle:"Eigentümerin",tel:"0171 0000017"}],ansprech:"Jonas Kessler",notiz:"Einfamilienhaus Baujahr 2019 mit ausgebautem Keller: KG, EG, OG, DG und Doppelgarage. PV 9,8 kWp mit Speicher, Wärmepumpe, Wallbox 11 kW, KNX in allen Räumen, Glasfaser. Hauptverteilung und Serverschrank im Technikraum (KG). Das DG wird gerade ausgebaut."},P.bu,vor(30));
  const ET=[["kg","KG",-1,["Technikraum","Heizungsraum","Werkstatt","Waschküche","Weinkeller","Heimkino","Flur KG"]],
    ["eg","EG",0,["Diele","Gäste-WC","Küche","Speisekammer","Wohnen / Essen","Büro","Wintergarten","Flur EG","Terrasse"]],
    ["ga","Garage",0,["Doppelgarage","Fahrradraum"]],
    ["og1","OG",1,["Schlafen","Ankleide","Bad","Kind 1","Kind 2","Bad Kinder","Flur OG","Balkon"]],
    ["dg","DG",2,["Studio","Gästezimmer","Duschbad","Abstellraum (Netzwerk)","Flur DG","Dachterrasse"]],
    ["au","Garten",0,["Pumpenhaus","Pool"]]];   /* Pool mit Pumpenhaus (Max 02.12.2026) */
  const R={}; const etagen=ET.map(([id,name,ebene,L])=>({id:"dh-"+id,name,ebene,raeume:L.map((n,i)=>{ const rid=`dh-${id}-${i+1}`; R[`${id}:${n}`]=rid; return {id:rid,name:n}; })}));
  const raum=(e,n)=>{ const x=R[`${e}:${n}`]; if(!x) throw new Error("Demo-Raum fehlt: "+e+" "+n); return x; };
  const da=(e,n)=>!!R[`${e}:${n}`];
  const verteiler=[{id:"dh-hv",name:"Zählerschrank / HV",raumId:raum("kg","Technikraum")},{id:"dh-uveg",name:"UV EG",raumId:raum("eg","Flur EG")},
    {id:"dh-uvga",name:"UV Garage",raumId:raum("ga","Doppelgarage")},{id:"dh-uvog",name:"UV OG/DG",raumId:raum("og1","Flur OG")},
    {id:"dh-uvpo",name:"UV Pumpenhaus",raumId:raum("au","Pumpenhaus")}];
  const rcds=[["hv1","dh-hv","1","A",40,30],["hv2","dh-hv","2","F",40,30],["hv3","dh-hv","3","A",16,30,1],["eg1","dh-uveg","1","A",40,30],["eg2","dh-uveg","2","A",40,30],["eg3","dh-uveg","3","F",40,30],
    ["ga1","dh-uvga","1","A",40,30],["ga2","dh-uvga","2","A",40,30],["og1","dh-uvog","1","A",40,30],["og2","dh-uvog","2","A",40,30],["og3","dh-uvog","3","A",40,30],["po1","dh-uvpo","1","A",40,30],["po2","dh-uvpo","2","B",40,30]]
    .map(([id,vId,nr,typ,In,idn,fils])=>({id:"dh-r-"+id,vId,nr,typ,in:String(In),idn:String(idn),...(fils?{fils:true}:{})}));
  const L15="NYM-J 3×1,5", L25="NYM-J 3×2,5", L525="NYM-J 5×2,5", L56="NYM-J 5×6";
  /* Stromkreise: [Verteiler, Nr, Bezeichnung, Schutz, RCD, Leitung, Stellen [Etage, Raum, Art, Fach, Lage]] */
  const SK=[
    ["hv","F1","Licht KG","B10","hv1",L15,["Technikraum","Heizungsraum","Werkstatt","Waschküche","Weinkeller","Heimkino","Flur KG"].map(n=>["kg",n,"licht",1,"Decke"])],
    ["hv","F2","Steckdosen Technikraum","B16","hv1",L25,[["kg","Technikraum","sd",2,"Eingang"],["kg","Technikraum","sd",2,"neben Tür"],["kg","Technikraum","sd",2,"Arbeitsfläche"]]],
    ["hv","F3","Serverschrank (eigener Kreis)","B16","hv1",L25,[["kg","Technikraum","sd",3,"Serverschrank"]]],
    ["hv","F4","Werkstatt Steckdosen","B16","hv1",L25,[["kg","Werkstatt","sd",3,"Arbeitsfläche"],["kg","Werkstatt","sd",3,"Arbeitsfläche"],["kg","Werkstatt","sd",1,"neben Tür"]]],
    ["hv","F5","Werkstatt CEE 16 A","C16","hv1",L525,[["kg","Werkstatt","fest",1,"CEE-Dose 16 A"]]],
    ["hv","F6","Waschmaschine","B16","hv2",L25,[["kg","Waschküche","sd",1,"Waschmaschine"]]],
    ["hv","F7","Trockner","B16","hv2",L25,[["kg","Waschküche","sd",1,"Trockner"]]],
    ["hv","F8","Waschküche Steckdosen","B16","hv2",L25,[["kg","Waschküche","sd",2,"Arbeitsfläche"]]],
    ["hv","F9","Heizung / WP-Innengerät","B16","hv2",L25,[["kg","Heizungsraum","fest",1,"Wärmepumpe Innengerät"],["kg","Heizungsraum","sd",1,"neben Tür"]]],
    ["hv","F10","Wärmepumpe Außengerät","C16","",L525,[["kg","Heizungsraum","fest",1,"Außengerät (Durchführung)"]]],
    ["hv","F11","Heimkino","B16","hv1",L25,[["kg","Heimkino","sd",3,"TV"],["kg","Heimkino","sd",2,"Beamer"],["kg","Heimkino","sd",1,"neben Tür"]]],
    ["hv","F12","Weinkeller Klimagerät","B16","hv1",L25,[["kg","Weinkeller","fest",1,"Klimagerät"]]],
    ["hv","F13","Außensteckdosen Terrasse","B16","hv3",L25,[["eg","Terrasse","sd",2,"Außen"],["eg","Terrasse","sd",1,"Außen"]]],
    ["hv","F14","PV-Wechselrichter","B20","","NYM-J 5×4",[["kg","Technikraum","fest",1,"Wechselrichter"]]],
    ["hv","F15","KNX-Spannungsversorgung, IP-Router","B10","",L15,[["kg","Technikraum","fest",1,"KNX-Netzteile im Zählerschrank"]]],
    ["uveg","F1","Licht EG","B10","eg1",L15,["Diele","Gäste-WC","Küche","Speisekammer","Wohnen / Essen","Büro","Wintergarten","Flur EG"].map(n=>["eg",n,"licht",1,"Decke"])],
    ["uveg","F2","Diele, Flur, Gäste-WC","B16","eg1",L25,[["eg","Diele","sd",1,"Eingang"],["eg","Flur EG","sd",2,"neben Tür"],["eg","Gäste-WC","sd",1,"neben Tür"]]],
    ["uveg","F3","Küche Arbeitsfläche links","B16","eg3",L25,[["eg","Küche","sd",2,"Arbeitsfläche"],["eg","Küche","sd",2,"Arbeitsfläche"]]],
    ["uveg","F4","Küche Arbeitsfläche rechts","B16","eg3",L25,[["eg","Küche","sd",3,"Arbeitsfläche"]]],
    ["uveg","F5","Herd","B16","eg3",L525,[["eg","Küche","herd",1,""]]],
    ["uveg","F6","Geschirrspüler","B16","eg3",L25,[["eg","Küche","sd",1,"Geschirrspüler"]]],
    ["uveg","F7","Kühl-/Gefrierkombi","B16","eg2",L25,[["eg","Küche","sd",1,"Kühlschrank"],["eg","Speisekammer","sd",1,"Gefriertruhe"]]],
    ["uveg","F8","Backofen / Dampfgarer","B16","eg3",L25,[["eg","Küche","fest",1,"Backofen"]]],
    ["uveg","F9","Wohnen Steckdosen","B16","eg2",L25,[["eg","Wohnen / Essen","sd",3,"TV"],["eg","Wohnen / Essen","sd",2,"neben Fenster"],["eg","Wohnen / Essen","sd",1,"neben Tür"]]],
    ["uveg","F10","Essen Steckdosen","B16","eg2",L25,[["eg","Wohnen / Essen","sd",2,"neben Fenster"],["eg","Wohnen / Essen","sd",2,"Arbeitsfläche"]]],
    ["uveg","F11","Büro","B16","eg1",L25,[["eg","Büro","sd",3,"Schreibtisch"],["eg","Büro","sd",3,"Schreibtisch"],["eg","Büro","sd",1,"neben Tür"]]],
    ["uveg","F12","Wintergarten","B16","eg1",L25,[["eg","Wintergarten","sd",2,"neben Fenster"],["eg","Wintergarten","sd",2,"neben Fenster"]]],
    ["uveg","F13","Rollläden EG","B10","eg2",L15,[["eg","Wohnen / Essen","fest",1,"Rollladenmotoren"]]],
    ["uveg","F14","Licht Wohnen / Essen (DALI)","B10","eg1","NYM-J 5×1,5",[["eg","Wohnen / Essen","licht",4,"Decke (DALI)"]]],
    ["uvga","F1","Wallbox 11 kW","B16","ga1",L56,[["ga","Doppelgarage","fest",1,"Wallbox"]]],
    ["uvga","F2","Licht Garage","B10","ga2",L15,[["ga","Doppelgarage","licht",1,"Decke"],["ga","Fahrradraum","licht",1,"Decke"]]],
    ["uvga","F3","Steckdosen Garage","B16","ga2",L25,[["ga","Doppelgarage","sd",2,"Arbeitsfläche"],["ga","Doppelgarage","sd",2,"neben Tür"],["ga","Fahrradraum","sd",2,"E-Bike laden"]]],
    ["uvga","F4","Garagentor","B16","ga2",L25,[["ga","Doppelgarage","fest",1,"Torantrieb"]]],
    ["uvga","F5","Außensteckdose Einfahrt","B16 6 kA FI/LS 30 mA Typ A","",L25,[["ga","Doppelgarage","sd",2,"Außen, Einfahrt"]]],   /* FI/LS für Vorführung und Plan-Zeichen (02.12.2026) */
    ["uvog","F1","Licht 1. OG","B10","og1",L15,["Schlafen","Ankleide","Bad","Kind 1","Kind 2","Bad Kinder","Flur OG"].map(n=>["og1",n,"licht",1,"Decke"])],
    ["uvog","F2","Schlafen","B16","og1",L25,[["og1","Schlafen","sd",2,"Bett"],["og1","Schlafen","sd",2,"Bett"],["og1","Schlafen","sd",2,"TV"]]],
    ["uvog","F3","Ankleide, Flur OG, Balkon","B16","og1",L25,[["og1","Ankleide","sd",1,"neben Tür"],["og1","Flur OG","sd",1,"neben Tür"],["og1","Balkon","sd",2,"Außen"]]],
    ["uvog","F4","Bad","B16","og2",L25,[["og1","Bad","sd",2,"Waschtisch"],["og1","Bad","fest",1,"Handtuchheizkörper"]]],
    ["uvog","F5","Kind 1","B16","og2",L25,[["og1","Kind 1","sd",3,"Schreibtisch"],["og1","Kind 1","sd",2,"Bett"],["og1","Kind 1","sd",1,"neben Tür"]]],
    ["uvog","F6","Kind 2","B16","og2",L25,[["og1","Kind 2","sd",3,"Schreibtisch"],["og1","Kind 2","sd",2,"Bett"],["og1","Kind 2","sd",1,"neben Tür"]]],
    ["uvog","F7","Bad Kinder","B16","og2",L25,[["og1","Bad Kinder","sd",2,"Waschtisch"]]],
    ["uvog","F8","Licht DG","B10","og3",L15,["Studio","Gästezimmer","Duschbad","Abstellraum (Netzwerk)","Flur DG"].map(n=>["dg",n,"licht",1,"Decke"])],
    ["uvog","F9","Gästezimmer DG","B16","og3",L25,[["dg","Gästezimmer","sd",2,"Bett"],["dg","Gästezimmer","sd",2,"TV"],["dg","Gästezimmer","sd",1,"neben Tür"]]],
    ["uvog","F10","Studio","B16","og3",L25,[["dg","Studio","sd",3,"Schreibtisch"],["dg","Studio","sd",3,"Schreibtisch"],["dg","Studio","sd",1,"neben Tür"]]],
    ["uvog","F11","Duschbad DG","B16","og3",L25,[["dg","Duschbad","sd",2,"Waschtisch"]]],
    ["uvog","F12","Durchlauferhitzer DG","B32","",L56,[["dg","Duschbad","fest",1,"Durchlauferhitzer 21 kW"]]],
    ["uvog","F13","Netzwerk-Verteiler DG","B16","og3",L25,[["dg","Abstellraum (Netzwerk)","sd",2,"Netzwerkschrank"]]],
    ["uvog","F14","Studio TV, Dachterrasse","B16","og3",L25,[["dg","Studio","sd",3,"TV"],["dg","Studio","sd",2,"neben Fenster"],["dg","Flur DG","sd",1,"neben Tür"],["dg","Dachterrasse","sd",2,"Außen"]]],
    ["uvog","F15","Rollläden OG","B10","og1",L15,[["og1","Schlafen","fest",1,"Rollladenmotoren"]]],
    /* UV Pumpenhaus: Pool nach DIN VDE 0100-702 – alles hinter 30-mA-RCD, Unterwasserscheinwerfer über Sicherheitstrafo 12 V; Pool-Wärmepumpe (Inverter, 3-phasig) an RCD Typ B */
    ["uvpo","F1","Filterpumpe Pool","B16","po1",L25,[["au","Pumpenhaus","fest",1,"Filterpumpe"]]],
    ["uvpo","F2","Poolbeleuchtung (Trafo 12 V)","B10","po1",L15,[["au","Pumpenhaus","fest",1,"Sicherheitstrafo 12 V"],["au","Pool","licht",2,"Unterwasserscheinwerfer"]]],
    ["uvpo","F3","Dosieranlage, Poolsteuerung","B10","po1",L15,[["au","Pumpenhaus","fest",1,"Dosieranlage"]]],
    ["uvpo","F4","Licht Pumpenhaus, Wege","B10","po1",L15,[["au","Pumpenhaus","licht",1,"Decke"],["au","Pool","licht",3,"Wegeleuchten"]]],
    ["uvpo","F5","Steckdosen Pumpenhaus, Pool","B16","po1",L25,[["au","Pumpenhaus","sd",2,"Wand"],["au","Pool","sd",1,"Außen"]]],
    ["uvpo","F6","Wärmepumpe Pool","C16","po2",L525,[["au","Pumpenhaus","fest",1,"Pool-Wärmepumpe (außen)"]]]];
  const stromkreise=[], stellen=[], ord={}; let si=0;
  SK.map(x=>{ const y=x.slice(); y[6]=x[6].filter(st=>da(st[0],st[1])); return y; }).filter(x=>x[6].length).forEach(([v,nr,bez,schutz,rcd,leitung,St],k)=>{ const id=`dh-sk-${v}-${nr}`; stromkreise.push({id,vId:"dh-"+v,nr,bez,schutz,rcdId:rcd?"dh-r-"+rcd:"",leitung});
    St.forEach(([e,n,art,fach,lage])=>{ const raumId=raum(e,n); ord[raumId]=(ord[raumId]||0)+1; stellen.push({id:`dh-st-${++si}`,raumId,ord:ord[raumId],art,fach,lage,skId:id}); }); });
  /* Verteiler im Schema der Legende (Reihe.RCD.Automat), mit QR-Aufkleber und Stand – fünfadrige Kreise sind dreipolig */
  for(let i=rcds.length-1;i>=0;i--) if(!stromkreise.some(x=>x.rcdId===rcds[i].id)) rcds.splice(i,1);   /* RCDs ohne Kreise (Räume im Demo-Haus nicht vorhanden) weglassen */
  stromkreise.forEach(x=>{ if(/5×/.test(x.leitung)&&!/DALI/.test(x.bez)) x.pole=3; });   /* DALI: einpolig, die zwei weiteren Adern sind DA+/DA− */
  const nrVon=alt=>(stromkreise.find(x=>x.id==="dh-sk-"+alt)||{}).nr||"";
  const vtTeile=[];
  demoVtSchema("dh-hv",rcds,stromkreise,vtTeile,"Ohne RCD: Wärmepumpe (Zähler 2, § 14a), PV und KNX"); ["dh-uveg","dh-uvga","dh-uvog","dh-uvpo"].forEach(v=>demoVtSchema(v,rcds,stromkreise,vtTeile,"Ohne RCD"));
  /* KNX im Verteiler (Max 02.12.2026): Busgeräte als Geräte in der Legende – Spannungsversorgungen, IP-Router, Linienkoppler, DALI-Gateway */
  const ge=(vId,L)=>{ let p=Math.max(-1,...[...rcds,...stromkreise,...vtTeile].filter(x=>x.vId===vId&&typeof x.pos==="number").map(x=>x.pos))+1;
    vtTeile.push({id:`${vId}-gr-knx`,vId,art:"gr",kz:"",bez:"KNX",schutz:"",pos:p++});
    L.forEach(([kz,bez,te],i)=>vtTeile.push({id:`${vId}-ge-${i+1}`,vId,art:"ge",kz,bez,schutz:"",te,pos:p++,...(i?{}:{umbruch:true})})); };
  ge("dh-hv",[["-T1","KNX-Spannungsversorgung 160 mA Hauptlinie (MDT STV-0160.02)",2],["-T2","KNX-Spannungsversorgung 640 mA Linie 1.1 (MDT STV-0640.02)",4],["-T3","KNX-Spannungsversorgung 320 mA Linie 1.2 (MDT STV-0320.02)",4],
    ["-K1","KNX-IP-Router (MDT SCN-IP100.03)",2],["-K2","Linienkoppler 1.1 (MDT SCN-LK001.03)",2],["-K3","Linienkoppler 1.2 (MDT SCN-LK001.03)",2],["-K4","Logikmodul (MDT SCN-LOG1.02)",2],["-K5","Heizungsaktor 8-fach (MDT AKH-0800.03)",4],["-K6","Heizungsaktor 8-fach (MDT AKH-0800.03)",4]]);
  ge("dh-uveg",[["-K1","DALI-Gateway, 1 DALI-Linie",4],["-K2","Jalousieaktor 8-fach (MDT JAL-0810.02)",8]]);
  ge("dh-uvog",[["-K1","Jalousieaktor 8-fach (MDT JAL-0810.02)",8]]);
  /* UV Pumpenhaus: Hauptschalter vor allem (Lasttrennschalter) – zeigt die Einspeisung über den Schalter wie hagerCAD */
  vtTeile.push({id:"dh-uvpo-ge-q0",vId:"dh-uvpo",art:"ge",kz:"-Q0",bez:"Hauptschalter (Lasttrennschalter)",schutz:"40 A",te:3,pos:-1});
  const VT={"dh-hv":["KS7HV2","TN-C-S | 230/400 V",true,-200],"dh-uveg":["KS7EG2","TN-S | 230/400 V",true,-200],"dh-uvga":["KS7GA2","TN-S | 230/400 V",true,-150],"dh-uvog":["KS7DG2","TN-S | 230/400 V",false,-3],"dh-uvpo":["KS7PH1","TN-S | 230/400 V",false,-1]};
  verteiler.forEach(v=>{ const [qr,netz,fertig,t]=VT[v.id]; Object.assign(v,{qr,netz,fertig,stand:tag(t),ersteller:P.mp.name,updated:vor(-t)}); });
  /* Verteilerplan: Einspeisung (HAK → HV, HV → UVs), Planangaben und KNX-Schaltaktor im Zählerschrank (Kanal → Abgang) */
  const hv=verteiler.find(v=>v.id==="dh-hv");
  hv.vplan={nr:"KS-2019-01",index:"B",anl:"EFH Kessler",ort:"Technikraum KG",esp:{q:"netz",netz:"TN-C-S",in:"63",vor:"NH 63 A gL/gG im HAK",leitung:"NYY-J 5×16",m:"3"}};
  [["dh-uveg","14"],["dh-uvga","22"],["dh-uvog","19"]].forEach(([id,m])=>{ verteiler.find(v=>v.id===id).vplan={esp:{q:"vt",von:"dh-hv",in:"35",vor:"C35 3-polig",leitung:"NYM-J 5×10",m}}; });
  verteiler.find(v=>v.id==="dh-uvpo").vplan={esp:{q:"vt",von:"dh-hv",in:"32",vor:"C32 3-polig",leitung:"NYY-J 5×6 (Erdkabel)",m:"38"}};
  hv.aktoren=[{id:"dh-akt1",bmk:"-D01",bez:"Schaltaktor 16-fach",typ:"MDT AKS-1616.03",kan:16}];
  /* Schaltaktoren je Verteiler (wie im KNX-Projekt: Technikraum, Flur EG, Flur OG, Pumpenhaus) – Kanal → Abgang */
  const akt=(vId,a,L)=>{ const v=verteiler.find(x=>x.id===vId); v.aktoren=[...(v.aktoren||[]),a]; L.forEach(([bez,k])=>{ const x=stromkreise.find(s=>s.vId===vId&&s.bez===bez); if(x) x.vp={...(x.vp||{}),ak:{a:a.id,k}}; }); };
  akt("dh-hv",hv.aktoren.pop(),[["Licht KG","A"],["Werkstatt Steckdosen","B"],["Heimkino","C"],["Weinkeller Klimagerät","D"],["Außensteckdosen Terrasse","E"]]);
  akt("dh-uveg",{id:"dh-akt-eg",bmk:"-D01",bez:"Schaltaktor 8-fach",typ:"MDT AKS-0816.03",kan:8},[["Licht EG","A"],["Wohnen Steckdosen","B"],["Wintergarten","C"]]);
  akt("dh-uvog",{id:"dh-akt-og",bmk:"-D01",bez:"Schaltaktor 8-fach",typ:"MDT AKS-0816.03",kan:8},[["Licht 1. OG","A"],["Licht DG","B"],["Studio TV, Dachterrasse","C"]]);
  akt("dh-uvpo",{id:"dh-akt-po",bmk:"-D01",bez:"Schaltaktor 4-fach",typ:"MDT AKS-0416.03",kan:4},[["Filterpumpe Pool","A"],["Poolbeleuchtung (Trafo 12 V)","B"],["Licht Pumpenhaus, Wege","C"]]);
  /* Betriebsmittel-Symbol von Hand, wo der Name täuscht (Pool, DALI) */
  [["dh-uvpo","Filterpumpe Pool","pu"],["dh-uvpo","Poolbeleuchtung (Trafo 12 V)","lampe"],["dh-uvpo","Dosieranlage, Poolsteuerung","sb"],["dh-uvpo","Licht Pumpenhaus, Wege","lampe"],["dh-uvpo","Steckdosen Pumpenhaus, Pool","sd"],["dh-uvpo","Wärmepumpe Pool","wp"],["dh-uveg","Licht Wohnen / Essen (DALI)","lampe"]]
    .forEach(([vId,bez,sym])=>{ const x=stromkreise.find(s=>s.vId===vId&&s.bez===bez); if(x) x.vp={...(x.vp||{}),sym}; });
  /* DALI: Leuchten Wohnen/Essen über DALI-Gateway -K1, DA+/DA− in derselben 5-adrigen Leitung, über Hilfskontakte am LS mit getrennt (wie Merten) */
  { const x=stromkreise.find(s=>s.vId==="dh-uveg"&&/DALI/.test(s.bez)); if(x) x.vp={...(x.vp||{}),zus:[{f:"DA+",a:"BK",i:"RD",z:"-K1 DA+"},{f:"DA−",a:"GY",i:"OG",z:"-K1 DA−"}],zusHk:"1"}; }
  /* Netzwerk: Serverschrank KG (Patchfeld 1–3), Mini-Verteiler DG (Patchfeld 4) */
  const schraenke=[
    {id:"dh-s1",nr:1,name:"Serverschrank",raumId:raum("kg","Technikraum"),he:42,bauart:"stand",breite:800,tiefe:1000,farbe:"auto",teile:[
      {id:"t1",typ:"luefter",pos:1,he:1,name:"Lüftereinschub"},{id:"t2",typ:"patch",pos:2,he:1,ports:24,nr:1,kat:"metz-130921"},{id:"t3",typ:"kabel",pos:3,he:1},{id:"t4",typ:"patch",pos:4,he:1,ports:24,nr:2,kat:"metz-130921"},{id:"t5",typ:"kabel",pos:5,he:1},
      {id:"t6",typ:"patch",pos:6,he:1,ports:24,nr:3,kat:"metz-130921"},{id:"t7",typ:"kabel",pos:7,he:1},{id:"t8",typ:"switch",pos:8,he:1,ports:48,poe:true,name:"USW-Pro-48-PoE",tiefe:400,kat:"uni-pro48poe"},{id:"t9",typ:"kabel",pos:9,he:1},
      {id:"t10",typ:"switch",pos:10,he:1,ports:8,name:"USW-Aggregation",tiefe:200,kat:"uni-agg"},{id:"t11",typ:"router",pos:12,he:1,name:"UDM-Pro",tiefe:286,kat:"udm-pro"},
      {id:"t12",typ:"boden",pos:13,he:2,name:"FRITZ!Box 5590 Fiber",kat:"fritz-5590"},{id:"t13",typ:"nas",pos:16,he:2,name:"RS1221+",tiefe:560,kat:"syno-rs1221"},
      {id:"t14",typ:"sonst",pos:19,he:2,name:"Home-Server (Proxmox, Home Assistant)",tiefe:650},{id:"t15",typ:"boden",pos:22,he:2,name:"KNX-IP-Router und Smart-Home-Gateways"},
      {id:"t16",typ:"pdu",pos:38,he:1,name:"Steckdosenleiste 8-fach, schaltbar"},{id:"t17",typ:"usv",pos:40,he:2,name:"APC Smart-UPS 1500 RM",tiefe:480}]},
    {id:"dh-s2",nr:2,name:"Mini-Verteiler",raumId:raum("dg","Abstellraum (Netzwerk)"),he:9,bauart:"wand",breite:600,tiefe:450,farbe:"auto",teile:[
      {id:"m1",typ:"patch",pos:1,he:1,ports:24,nr:1,kat:"metz-130921"},{id:"m2",typ:"kabel",pos:2,he:1},{id:"m3",typ:"switch",pos:3,he:1,ports:24,poe:true,name:"USW-24-PoE",tiefe:220,kat:"uni-24poe"},
      {id:"m4",typ:"boden",pos:5,he:2,name:"Uplink: Glasfaser vom Serverschrank"},{id:"m5",typ:"pdu",pos:9,he:1,name:"Steckdosenleiste 6-fach"}]}];
  /* Datendosen: [Etage, Raum, Ports, Lage, Patchfeld] – Ports im Patchfeld werden der Reihe nach vergeben; 4 = Patchfeld 1 im Mini-Verteiler.
     Zwei Schränke ⇒ Schema „Schranknummer.Patchfeld.Port“ (beschr:"nr"): angezeigt als 1.1.13 / 2.1.5, gespeichert 1.13 / 1.5 */
  const DO=[["kg","Heimkino",2,"TV",1],["kg","Heizungsraum",1,"Wärmepumpe (Modbus)",1],["kg","Werkstatt",2,"Arbeitsfläche",1],["kg","Flur KG",1,"Decke (WLAN-AP)",1],
    ["eg","Diele",2,"Eingang",1],["eg","Büro",2,"Schreibtisch",1],["eg","Büro",2,"Schreibtisch",1],["eg","Wohnen / Essen",2,"TV",1],["eg","Wohnen / Essen",1,"Decke (WLAN-AP)",1],
    ["eg","Küche",1,"neben Tür",1],["eg","Wintergarten",1,"Decke (WLAN-AP)",1],["eg","Terrasse",1,"Außen (Kamera)",1],
    ["ga","Doppelgarage",2,"Wallbox (Lastmanagement)",2],["ga","Doppelgarage",1,"Decke (WLAN-AP)",2],["ga","Doppelgarage",1,"Außen (Kamera Einfahrt)",2],
    ["og1","Schlafen",2,"TV",4],["og1","Kind 1",2,"Schreibtisch",4],["og1","Kind 2",2,"Schreibtisch",4],["og1","Flur OG",1,"Decke (WLAN-AP)",4],["og1","Balkon",1,"Außen (Kamera)",4],
    ["dg","Studio",2,"Schreibtisch",4],["dg","Studio",2,"Schreibtisch",4],["dg","Studio",2,"TV",4],["dg","Gästezimmer",2,"TV",4],["dg","Flur DG",1,"Decke (WLAN-AP)",4],["dg","Dachterrasse",1,"Außen (Kamera)",4]];
  const frei={}, dosen=[], dord={}; DO.filter(x=>da(x[0],x[1])).forEach(([e,n,ports,lage,pf],i)=>{ const raumId=raum(e,n), pp={}; for(let p=1;p<=ports;p++){ frei[pf]=(frei[pf]||0)+1; pp[p]=`${pf===4?1:pf}.${frei[pf]}`; }
    dord[raumId]=(dord[raumId]||0)+1; const zw=/WLAN/.test(lage)?"ap":/Kamera/.test(lage)?"kamera":/TV/.test(lage)?"tv":/Wärmepumpe|Wallbox/.test(lage)?"smart":"arbeitsplatz", nutz={}; for(let p=1;p<=ports;p++) nutz[p]=zw==="arbeitsplatz"&&p===2&&/Schreibtisch/.test(lage)?"telefon":zw;
    dosen.push({id:`dh-d-${i+1}`,raumId,ord:dord[raumId],ports,lage,sId:pf===4?"dh-s2":"dh-s1",pp,nutz}); });
  const knx=demoKnx(R,P,vor);
  const g=r({id:"g-k_demo-k6",demoV:4,ortId:"k:demo-k6",etagen,verteiler,rcds,stromkreise,vtTeile,stellen,schraenke,dosen,knx,beschr:"nr",pkFarben:{an:true,z:{arbeitsplatz:"blau",ap:"gelb",kamera:"schwarz",telefon:"gruen",tv:"weiss",smart:"orange",drucker:"violett",uplink:"rot"}},anschluss:{art:"glasfaser",anbieter:"Deutsche Glasfaser",raumId:raum("kg","Technikraum"),ont:"box",weg:"glas_zum_schrank",routerKat:"fritz-5590",routerOrt:"s:dh-s1",notiz:"Glasfaser im Leerrohr vom Hausübergabepunkt bis in den Serverschrank, GF-TA im Schrank"}},P.mp,vor(6));
  /* Netzwerkprüfung (läuft): fast alles gemessen, ein paar typische Fehler, im OG der Balkon noch offen */
  const nw={}; let li=0;
  dosen.forEach(d=>{ for(let p=1;p<=d.ports;p++){ const id=`${d.id}.${p}`, et=Object.keys(R).find(k=>R[k]===d.raumId).split(":")[0], i=li++;
    if(/Balkon/.test(Object.keys(R).find(k=>R[k]===d.raumId))) continue; /* noch nicht gemessen */
    const basis={kg:9,eg:21,ga:34,og1:31,dg:14}[et]||20, len=(basis+((i*7.3)%17)).toFixed(1).replace(".",",");
    const w={wm:"ok",wmap:"12345678",wmS:"ok",len,v10:"ok",v100:"ok",v1g:"ok"}; if(/WLAN|Kamera/.test(d.lage)){ w.poe="ok"; w.poeW=/WLAN/.test(d.lage)?"12,4":"6,8"; } else w.poe="na";
    nw[id]=w; } });
  const dose=(raumName,nr)=>dosen.filter(d=>Object.keys(R).find(k=>R[k]===d.raumId).endsWith(":"+raumName))[nr||0];
  const k2=dose("Kind 2"); Object.assign(nw[k2.id+".1"],{wm:"nok",wmap:"12645378",wmF:"Paar 3/6 verpolt"});
  const sch=dose("Schlafen"); Object.assign(nw[sch.id+".2"],{wm:"nok",wmap:"12345608",wmF:"Ader 7 offen",v1g:"nok"});
  const ter2=dose("Terrasse"); Object.assign(nw[ter2.id+".1"],{len:"104,5",mangel:"Leitungsweg zur Terrasse zu lang – Kamera über PoE-Extender oder vom Mini-Verteiler im OG neu anfahren"});
  const gap=dose("Doppelgarage",1); Object.assign(nw[gap.id+".1"],{poe:"nok",poeW:"",mangel:"Access Point startet unter Last neu – PoE-Budget bzw. Kabel prüfen"});
  const hz=dose("Heizungsraum"); nw[hz.id+".1"]={ng:"Wärmepumpe angeschlossen, Port nicht abgeklemmt"};
  const netz=r({id:"demo-ec-netz",art:"netz",kundeId:"demo-k6",standortId:"",ortId:"k:demo-k6",datum:tag(-1),pruefart:"Abnahme",pruefer:P.mp.name,status:"laeuft",
    kabel:"Cat 7 Verlegekabel S/FTP, Cat 6A Module",belegung:"T568A",schirm:"ja",sicht:{},werte:nw,netz:{},umfang:null,
    geraet:{mess:"Trend Networks SignalTEK NT",kurz:"SignalTEK NT",sn:"DEMO-0001",kal:""}},P.mp,vor(1));
  /* Installationsprüfung (E-CHECK, läuft): Keller, EG und Garage gemessen, OG noch offen; Mangel an der Terrasse */
  const iw={}; let zi=0; const zs=()=>(0.42+((zi++*0.137)%0.9)).toFixed(2).replace(".",",");
  rcds.filter(x=>!/og/.test(x.id)).forEach((x,i)=>{ iw[x.id]={t1:String(16+i*3),t5:String(8+i),idelta:String(19+i),ub:"0,"+(5+i)}; });
  stromkreise.filter(s=>s.vId!=="dh-uvog").forEach((s,i)=>{ iw[s.id]={riso:i%4===2?"280":">500",rlo:(0.12+(i%6)*0.07).toFixed(2).replace(".",",")}; if(!s.rcdId||s.schutz.startsWith("C")||stellen.filter(st=>st.skId===s.id).every(st=>st.art==="licht")) iw[s.id].zs=zs(); });
  stellen.forEach((st,k)=>{ const sk=stromkreise.find(s=>s.id===st.skId); if(!sk||sk.vId==="dh-uvog"||st.art==="licht"||st.art==="sonst") return; const n=st.art==="sd"?st.fach:1;
    for(let p=1;p<=n;p++) iw[`${st.id}.${p}`]={zs:zs()}; });
  const ter=stellen.find(st=>st.raumId===raum("eg","Terrasse")); iw[ter.id+".1"]={zs:"3,12",mangel:"Z s zu hoch – Klemmstelle in der Außendose prüfen"};
  const sicht={}; for(let i=0;i<12;i++) sicht["s"+i]="ok"; sicht.s4="nok"; sicht.s7="na";
  const anl=r({id:"demo-ec-anl",art:"anlage",kundeId:"demo-k6",standortId:"",ortId:"k:demo-k6",datum:tag(-3),pruefart:"E-CHECK",pruefer:P.ms.name,status:"laeuft",
    sicht,werte:iw,netz:{form:"TN-C-S",hak:"63 A"},umfang:null,fristM:48,geraet:{mess:"Wiha MFT one",kurz:"MFT 1",sn:"MFT1-DEMO",kal:"03/2027"}},P.ms,vor(3));
  const A=(id,o)=>r(Object.assign({id,ortId:"k:demo-k6",kundeId:"demo-k6",pruefungen:[],aenderungen:[]},o),P.mp,vor(20));
  const anlagen=[
    A("demo-an-wp",{nr:"WP-1",bez:"Wärmepumpe",hersteller:"Bosch",typ:"Compress 6800i AW 12 E",baujahr:"2019",leistung:"5,5",spannung:"400",etageId:"dh-kg",raum:"Heizungsraum / Außengerät Garten",vId:"dh-hv",abgang:nrVon("hv-F10"),absicherung:"C16",zuleitung:"NYM-J 5×2,5 mm²",fristM:12,
      pruefungen:[{id:"demo-wp-p",datum:tag(-200),erg:"ok",notiz:"Wartung mit Heizungsbauer",wer:P.ms}],aenderungen:[{id:"demo-wp-a",at:vor(90),datum:tag(-90),was:"Modbus-Anbindung an Netzwerk (Datendose Heizungsraum)",warum:"PV-Überschussregelung",wer:P.mp}]}),
    A("demo-an-wb",{nr:"WB-1",bez:"Wallbox 11 kW",hersteller:"KEBA",typ:"KeContact P30 x-series",baujahr:"2023",leistung:"11",spannung:"400",etageId:"dh-ga",raum:"Doppelgarage",vId:"dh-uvga",abgang:nrVon("uvga-F1"),absicherung:"B16",zuleitung:"NYM-J 5×6 mm²",fristM:48,
      pruefungen:[{id:"demo-wb-p",datum:tag(-20),erg:"ok",notiz:"Erstprüfung nach DIN VDE 0100-722 (EVSE-App)",wer:P.mp}]}),
    A("demo-an-pv",{nr:"PV-1",bez:"PV-Anlage 9,8 kWp mit Speicher",hersteller:"Fronius / BYD",typ:"Symo GEN24 8.0 Plus · HVS 10.2",baujahr:"2021",leistung:"9,8",spannung:"400",etageId:"dh-kg",raum:"Technikraum",vId:"dh-hv",abgang:nrVon("hv-F14"),absicherung:"B20",zuleitung:"NYM-J 5×4 mm²",fristM:48,pruefungen:[],aenderungen:[]})];
  return {kunde,gebaeude:[g],echecks:[anl,netz],anlagen}; }

/* KNX im Haus Kessler: Linie 1.1 (KG, EG, Garage – mit den Aktoren im Technikraum) und 1.2 (OG, DG), MDT-Geräte.
   KG bis OG programmiert, eingebaut und geprüft (im OG zwei noch nicht geprüft), ein Raumthermostat defekt; das DG ist im Ausbau und noch offen. */
function demoKnx(R,P,vor){ const kt=(x,ma)=>({id:"MDT:"+x,name:"MDT · "+x,...(ma?{ma}:{})});
  const RANG=["jal","schalt","dimm","heiz","praes","bew","rtr","tast","bin","disp","stell","motor"], rang=t=>{ const i=RANG.indexOf(t); return i<0?99:i; };
  /* Aktoren dort, wo sie im Verteilerplan stehen (02.12.2026): HV im Technikraum, UV EG und UV OG im Flur, UV Pumpenhaus */
  const D={"kg:Technikraum":[["schalt","AKS-1616.03"],["heiz","AKH-0800.03",2],["bin","BE-08000.02"],["kat:Logik","SCN-LOG1.02"],["kat:IP-Router","SCN-IP100.03"],["kat:Visualisierung","VC-EASY.03"]],
    "eg:Flur EG":[["praes","SCN-P360D3.03"],["schalt","AKS-0816.03"],["dimm","AKD-0401.02"],["jal","JAL-0810.02"],["kat:DALI-Gateway",""]],
    "og1:Flur OG":[["praes","SCN-P360D3.03"],["tast","BE-TA55P2.02"],["schalt","AKS-0816.03"],["dimm","AKD-0401.02"],["jal","JAL-0810.02"]],
    "au:Pumpenhaus":[["schalt","AKS-0416.03"],["tast","BE-TA55P2.02"]],
    "kg:Heizungsraum":[["bin","BE-08000.02"]],"kg:Werkstatt":[["tast","BE-TA55P2.02"],["bew","SCN-BWM55.02"]],"kg:Waschküche":[["bew","SCN-BWM55.02"]],"kg:Weinkeller":[["rtr","SCN-RTR55S.01"]],
    "kg:Heimkino":[["tast","BE-TA55P6.02"],["rtr","SCN-RTR55S.01"]],"kg:Flur KG":[["praes","SCN-P360D3.03",2]],
    "eg:Diele":[["praes","SCN-P360D3.03"],["tast","BE-TA55P4.02"]],"eg:Gäste-WC":[["bew","SCN-BWM55.02"]],"eg:Küche":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],"eg:Speisekammer":[["bew","SCN-BWM55.02"]],
    "eg:Wohnen / Essen":[["praes","SCN-P360D3.03"],["tast","BE-TA55P6.02",2],["rtr","SCN-RTR55S.01"]],"eg:Büro":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],"eg:Wintergarten":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],
    "eg:Terrasse":[["kat:Wetterstation","SCN-WS3HW.01"]],
    "ga:Doppelgarage":[["praes","SCN-P360D3.03"],["tast","BE-TA55P2.02"]],"ga:Fahrradraum":[["bew","SCN-BWM55.02"]],
    "og1:Schlafen":[["tast","BE-TA55P6.02"],["rtr","SCN-RTR55S.01"]],"og1:Ankleide":[["bew","SCN-BWM55.02"]],"og1:Bad":[["praes","SCN-P360D3.03"],["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],
    "og1:Kind 1":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],"og1:Kind 2":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],"og1:Bad Kinder":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],
    "dg:Studio":[["praes","SCN-P360D3.03"],["tast","BE-TA55P4.02",2],["rtr","SCN-RTR55S.01"]],"dg:Gästezimmer":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],"dg:Duschbad":[["tast","BE-TA55P4.02"],["rtr","SCN-RTR55S.01"]],
    "dg:Abstellraum (Netzwerk)":[["bew","SCN-BWM55.02"]],"dg:Flur DG":[["praes","SCN-P360D3.03"]]};
  const linien=[{id:"dh-l11",bereich:1,linie:1,start:1,raeume:[],koppler:kt("SCN-LK001.03"),netzteil:kt("STV-0640.02",640),laenge:240},{id:"dh-l12",bereich:1,linie:2,start:1,raeume:[],koppler:kt("SCN-LK001.03"),netzteil:kt("STV-0320.02",320),laenge:160}];
  const geraete=[], produkte=[], erl=at=>({at,von:"Max",mail:P.mp.mail}); let n=0;
  Object.keys(R).forEach(key=>{ const L=D[key]; if(!L) return; const et=key.split(":")[0], raumId=R[key], li=/^(og1|dg)$/.test(et)?linien[1]:linien[0]; li.raeume.push(raumId);
    const G=[...L]; if(L.some(x=>x[0]==="rtr")) G.push(["stell","",2]);
    G.sort((a,b)=>rang(a[0])-rang(b[0])).forEach(([typ,prod,anz])=>{ for(let k=0;k<(anz||1);k++){ const d={id:"dh-kx-"+(++n),raumId,typ,zustand:"neu",created:vor(400)+n};
      if(prod){ d.prod="MDT:"+prod; if(!produkte.some(p=>p.id===d.prod)) produkte.push({id:d.prod,typ,std:!produkte.some(p=>p.typ===typ&&p.std)}); }
      if(et!=="dg"){ d.prog=erl(vor(60)); d.einb=erl(vor(55)); if(!(et==="og1"&&/Bad Kinder|Flur OG/.test(key))) d.pruef=erl(vor(50)); }
      geraete.push(d); } }); });
  /* Adressen je Linie Raum für Raum, nur Busgeräte (Stellantriebe hängen am Heizungsaktor) */
  linien.forEach(l=>{ let nr=l.start; geraete.filter(d=>l.raeume.includes(d.raumId)&&!["stell","motor"].includes(d.typ)).forEach(d=>{ d.nr=nr++; }); });
  const def=geraete.find(d=>d.raumId===R["og1:Kind 2"]&&d.typ==="rtr"); if(def) def.problem={art:"defekt",notiz:"Display bleibt dunkel – Ersatz ist bestellt",von:"A. Brandl",mail:P.ab.mail,at:vor(3)};
  return {an:true,created:vor(400),updated:vor(0,5),linien,geraete,produkte,backbone:{art:"tp"},bereiche:{1:{netzteil:kt("STV-0160.02",160)}}}; }

let demoCache=null;
/* Beispieldaten in den Speicher dieser App legen (nicht in die Datenbank) – true, wenn etwas dazugekommen ist */
function demoNachfuellen(){
  if(!demoAn()||typeof DB==="undefined"||typeof KINDS==="undefined") return false;
  demoCache=demoCache||demoDaten(); let neu=false;
  /* Testumgebung (nur mit __EVSE_TEST_AUTH__, also nie live): Speicher für Testskripte erreichbar machen, z. B. um eine Vergleichsanlage lokal einzuspielen */
  if(window.__EVSE_TEST_AUTH__){ window.__TEST_DB__=DB; window.__TEST_EVAL__=c=>eval(c);   /* nur im Test: App-Funktionen aufrufen */ window.__TEST_FN__={hagerLesen:typeof vpHagerLesen==="function"?vpHagerLesen:null,hagerEintraege:typeof vpHagerEintraege==="function"?vpHagerEintraege:null,vpModell:typeof vpModell==="function"?vpModell:null,vsVorlage:typeof vsVorlage==="function"?vsVorlage:null,satz:typeof VPG!=="undefined"?VPG.satz:null}; }
  /* EVSE: vollständige Protokolle statt Listen-Platzhalter. Erkennung über newProto – EVSE kennt inzwischen auch „vorgaenge“ */
  const evse=typeof newProto==="function"&&typeof newSaeule==="function", uebersicht=!evse&&KINDS.includes("vorgaenge");
  for(const [k,L] of Object.entries(demoCache)){ if(!DB[k]||!(KINDS.includes(k)||k==="notizen")||(k==="pruefungen"&&!uebersicht&&!evse)) continue;
    for(const x of L) if(!DB[k].has(x.id)||(x.demoV&&DB[k].get(x.id).demo&&DB[k].get(x.id).demoV!==x.demoV)){   /* demoV: Beispiel wurde erweitert ⇒ alte gespeicherte Fassung ersetzen */ let r=JSON.parse(JSON.stringify(x)); if(k==="pruefungen"&&evse){ try{ r=demoEvseVoll(r); }catch(e){ continue; } } DB[k].set(x.id,r); neu=true; } }
  return neu;
}
/* EVSE-Beispielprotokoll mit echten Messwerten (alle im Grenzwert). fertig=false: Sichtprüfung und die ersten Messungen erledigt, Rest offen */
const DEMO_WERTE={rpe:"0,12",riso12:"299",riso13:"299",riso23:"299",riso1pe:"287",riso2pe:"299",riso3pe:"264",risonpe:"275",risov:"500 V",pevt:"ok",cp:"ok",u1:"231",u2:"232",u3:"229",unpe:"0,4",dreh:"rechts (123)",zs1:"0,38",zs2:"0,41",zs3:"0,39",ria:"21",ub:"1,2",r1:"24",dc6ms:"2800",r05:"ok",r5:"12",fe:"ok",ff:"ok"};
const DEMO_WB={"demo-p6":[["Wallbox Garage","KEBA KeContact P30 x-series 11 kW","KC-P30-2318841","Doppelgarage, Rückwand"]],"demo-p1":[1,2].map(n=>[`Ladepunkt B${n}`,"Mennekes AMTRON 4Business 22 kW",`AM4B-7740${n}`,`Besucherparkplatz, Platz B${n}`]),"demo-p7":[1,2,3,4].map(n=>[`Ladepunkt ${n}`,"Mennekes AMTRON 4Business 22 kW",`AM4B-7731${n}`,`Mitarbeiterparkplatz, Platz ${n}`])};
/* gezeichnete Beispiel-Unterschrift als PNG (wie vom Unterschriftenfeld) */
function demoUnterschrift(n){ try{ const c=document.createElement("canvas"); c.width=360; c.height=110; const g=c.getContext("2d"); g.strokeStyle="#1d2a5a"; g.lineWidth=3; g.lineCap=g.lineJoin="round"; g.beginPath();
  for(let t=0;t<=1;t+=.005){ const x=20+t*320, y=60+Math.sin(t*(n===1?23:17))*22*(1-t*.6)+Math.sin(t*(n===1?7:5)+n)*12; t?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
  g.beginPath(); g.moveTo(40,92); g.quadraticCurveTo(180,80,330,88); g.stroke(); return c.toDataURL("image/png"); }catch(e){ return ""; } }
function demoEvseVoll(x){ const p=newProto(), fertig=!!x.pdfAblage, wb=DEMO_WB[x.id]||[["Wallbox 1","Wallbox 11 kW","SN-"+x.id.slice(-2),""]];
  p.id=x.id; p.kundeId=x.kundeId; p.standortId=x.standortId||null; p.ladeparkId=x.ladeparkId||null;
  Object.assign(p.p,{datum:x.p.datum,art:x.p.art,pruefer:x.p.pruefer,auftragsnr:x.id==="demo-p6"?"A-24109":x.p.auftragsnr||"",geraetSn:"S260400105",kal:"03/2027"});
  p.s=wb.map((w,i)=>{ const s=newSaeule(i+1,"Wallbox"); const gr=/22 kW/.test(w[1]); Object.assign(s,{name:w[0],typ:w[1],sn:w[2],ort:w[3],fw:"1.4.2",absTyp:gr?"LS C":"LS B",absIn:gr?"32":"16",inenn:gr?"32":"16",phasen:3,lps:1,freigabe:gr?"22 kW":"11 kW",fotoPflicht:false}); /* Demo ohne Fotos – sonst bliebe „Fotos fehlen“ offen */
    SICHT.forEach(r=>s.sicht[r.k]=fertig||i===0?"ok":"");
    const ks=Object.keys(DEMO_WERTE), bis=fertig?ks.length:i===0?ks.indexOf("zs1"):1; /* in Arbeit: bis vor die Schleifenimpedanz */
    ks.slice(0,bis).forEach(k=>s.lp[0].v[k]=DEMO_WERTE[k]);
    if(x.id==="demo-p7"&&i===1) s.lp[0].v.rpe="1,84"; /* Mangel wie im PDF: Schutzleiter Ladepunkt 2 */ return s; });
  p.a=Object.assign(p.a,{naechste:x.a&&x.a.naechste||"",sigP:fertig?demoUnterschrift(1):"",sigPName:fertig?x.p.pruefer:"",sigK:fertig?demoUnterschrift(2):"",sigKName:fertig?(x.id==="demo-p6"?"Jonas Kessler":"Herr Albers"):""});
  return Object.assign(p,{demo:true,demoV:x.demoV,pdfAblage:x.pdfAblage||"",createdBy:x.createdBy,created:x.created,updated:x.updated,updatedBy:x.updatedBy}); }
function demoIdb(rq){ return new Promise((res,rej)=>{ rq.onsuccess=()=>res(rq.result); rq.onerror=()=>rej(rq.error); }); }
function demoTx(tx){ return new Promise(res=>{ tx.oncomplete=tx.onerror=tx.onabort=()=>res(); }); }
/* Alles mit demo:true von diesem Gerät entfernen (auch Beispieldaten, die beim Ausprobieren geändert und dabei gespeichert wurden) */
async function demoSchalten(){
  for(const [name,stores] of DEMO_SPEICHER){
    try{ const db=await openStores(name,stores,true);
      for(const s of stores){ if(!db.objectStoreNames.contains(s)) continue; const alle=await demoIdb(db.transaction(s).objectStore(s).getAll()); const tx=db.transaction(s,"readwrite"); alle.filter(r=>r&&r.demo&&!r.sim).forEach(r=>tx.objectStore(s).delete(r.id)); /* sim: Auftrags-Simulation räumt selbst auf */ await demoTx(tx); }
      db.close(); }catch(e){}
  }
  try{ const rq=indexedDB.open("baustelle_fotos",1); rq.onupgradeneeded=()=>rq.result.createObjectStore("f"); const db=await demoIdb(rq);
    if(db.objectStoreNames.contains("f")){ const tx=db.transaction("f","readwrite"); Object.keys(DEMO_FOTOS).forEach(id=>tx.objectStore("f").delete(id)); await demoTx(tx); } db.close(); }catch(e){}
  try{ const db=await demoIdb(indexedDB.open("irrgang_dateien"));
    if(db.objectStoreNames.contains("d")){ const ks=(await demoIdb(db.transaction("d").objectStore("d").getAllKeys())).filter(k=>String(k).startsWith("demo-")); if(ks.length){ const tx=db.transaction("d","readwrite"); ks.forEach(k=>tx.objectStore("d").delete(k)); await demoTx(tx); } }
    db.close(); }catch(e){}
  try{ const db=await demoIdb(indexedDB.open("evse_protokolle"));
    if(db.objectStoreNames.contains("meta")){ const m=await demoIdb(db.transaction("meta").objectStore("meta").getAll()), weg=m.filter(x=>x.demo).map(x=>x.id);
      if(weg.length){ const tx=db.transaction(["meta","blob"],"readwrite"); weg.forEach(id=>{ tx.objectStore("meta").delete(id); tx.objectStore("blob").delete(id); }); await demoTx(tx); } }
    db.close(); }catch(e){}
  location.reload();
}
function demoUmschalten(an){
  try{ localStorage.setItem(DEMO_KEY,an?"1":"0"); }catch(e){}
  if(an){ demoNachfuellen(); render(); }
  else demoSchalten();
}
/* „Nur Beispieldaten“ für Vorführungen: echte Kunden, Aufträge usw. werden ausgeblendet (nur auf diesem Gerät, nichts wird gelöscht).
   Funktionsdeklaration, damit live() sie auch vor dieser Stelle aufrufen kann. */
const DEMO_NUR_KEY="irrgang_nur_demo", DEMO_NUR_IMMER=["einstellungen","profile","geraete","katalog"];
function nurDemo(){ try{ return localStorage.getItem(DEMO_NUR_KEY)==="1"&&demoAn(); }catch(e){ return false; } }
function nurDemoFilter(k,r){ return !nurDemo()||!!r.demo||DEMO_NUR_IMMER.includes(k); }
function nurDemoSetzen(an){ try{ localStorage.setItem(DEMO_NUR_KEY,an?"1":"0"); }catch(e){} if(an&&!demoAn()) demoUmschalten(true); render(); }
const demoDa=()=>["kunden","standorte","baustellen","pruefungen","eintraege","vorgaenge","anforderungen","gebaeude","echecks","anlagen","termine"].some(k=>DB[k]&&[...DB[k].values()].some(r=>r.demo&&!r.sim));
let demoWeg=false;
/* Demo aus, aber noch Beispieldaten auf dem Gerät (z. B. in einer anderen App ausgeschaltet) ⇒ aufräumen */
const demoPruefen=()=>{ try{ if(!demoAn()&&!demoWeg&&demoDa()){ demoWeg=true; demoSchalten(); } }catch(e){} };
addEventListener("load",()=>{ setTimeout(demoPruefen,1500); setTimeout(demoPruefen,6000); });
/* Schalter kommt evtl. erst mit dem Abgleich (andere App/anderes Gerät): regelmäßig nachsehen */
setInterval(()=>{ try{ if(demoAn()){ if(demoNachfuellen()) (typeof softRender==="function"?softRender:render)(); } else demoPruefen(); }catch(e){} },8000);
/* ===== Entwickler-Einstellungen (nur Rolle „Entwickler“): ganz unten in „Mehr“ ===== */
/* Entwickler: Rolle in Microsoft oder in der Mitarbeiterliste der Übersicht als „Entwickler“ eingetragen */
/* in der „Ansicht als Mitarbeiter“ (profil.js) nicht – zurück geht es dann über die Karte oben in den Einstellungen */
const istEntwickler=()=>typeof ansichtMaAktiv==="function"&&ansichtMaAktiv()?false:typeof echtEntwickler==="function"&&echtEntwickler();
/* Beispieldaten an/aus – unabhängig von der Präsentation (nur dieses Gerät, wird nie hochgeladen) */
function demoZeile(){ const an=demoAn(), nur=an&&nurDemo(), z=(act,t,sub,on)=>`<div class="li" role="button" tabindex="0" data-act="${act}"><span class="av">${icon("bulb")}</span><span class="lt"><span class="h">${t}</span><span class="s">${sub}</span></span><span class="st">${typeof pill==="function"?pill(on?"ok":"wip",on?"an":"aus"):on?"an":"aus"}</span></div>`;
  return z("demoUm","Beispieldaten",an?"Beispielkunden, Verteiler mit QR, Prüfungen und Aufträge – nur auf diesem Gerät, wird nie hochgeladen":"Zum Ausprobieren einschalten – ausschalten entfernt sie wieder",an)
    +(an?z("demoNurUm","Nur Beispieldaten zeigen",nur?"Echte Kunden und Daten sind ausgeblendet (nicht gelöscht)":"Echte Daten und Beispieldaten gemischt",nur):""); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-act="demoUm"],[data-act="demoNurUm"]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  if(b.dataset.act==="demoNurUm"){ nurDemoSetzen(!nurDemo()); return; }
  try{ localStorage.removeItem("irrgang_demo_tour"); }catch(x){}
  if(demoAn()){ if(typeof toast==="function") toast("Beispieldaten werden entfernt …"); setTimeout(()=>demoUmschalten(false),300); } else { demoUmschalten(true); if(typeof toast==="function") toast("Beispieldaten sind an – nur auf diesem Gerät"); } },true);
function entwicklerBereich(){ if(!istEntwickler()) return ""; const z=[typeof mlDiagZeile==="function"&&ME.mail?mlDiagZeile():"",typeof mlTestZeile==="function"&&ME.mail?mlTestZeile():"",typeof simZeile==="function"&&ME.mail?simZeile():"",typeof wuEntwZeile==="function"&&ME.mail?wuEntwZeile():"",demoZeile(),typeof tourZeile==="function"?tourZeile():"",typeof ansichtZeile==="function"?ansichtZeile(false):"",typeof kdImportZeile==="function"?kdImportZeile():"",typeof taZeile==="function"?taZeile():"",typeof etsZeile==="function"?etsZeile():"",typeof fnZeile==="function"?fnZeile():""].join("").trim();
  if(!z) return ""; const zu=!!META.entwZu; /* ein- und ausklappbar, Zustand je Gerät */
  return `<button type="button" class="sec-lbl sec-klapp" data-act="entwKlapp" aria-expanded="${!zu}">Entwickler<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg></button>${zu?"":`<div class="list">${z}</div>`}`; }
/* keine Markierung mehr am Profilbild (der gelbe Ring ist weg) – nur die Klasse für evtl. Sonderfälle */
function demoMarke(){ document.getElementById("demoMarke")?.remove(); document.getElementById("demoStil")?.remove(); document.body.classList.toggle("demo-an",demoAn());
  const av=document.getElementById("avBtn"); if(av&&(av.title||"").startsWith("Demo")) av.removeAttribute("title"); }

/* ===== Beispiel-PDFs und -Bilder für die Demo (ohne Bibliothek, läuft in allen Apps) ===== */
const DEMO_WIN={"–":"\x96","—":"\x97","„":"\x84","“":"\x93","”":"\x94","‚":"\x82","‘":"\x91","’":"\x92","€":"\x80","…":"\x85","•":"\x95","Ω":"Ohm","≥":">=","≤":"<=","→":"->","›":">"};
const demoWin=t=>[...String(t)].map(c=>DEMO_WIN[c]!==undefined?DEMO_WIN[c]:c.charCodeAt(0)<256?c:"?").join("");
/* kleines PDF (A4) aus Textzeilen, Flächen und Linien – Koordinaten in pt von oben links */
function demoPdfBauen(male){
  const W=595,H=842; let c="";
  const pe=x=>demoWin(x).replace(/[\\()]/g,m=>"\\"+m);
  const P={ text:(x,y,t,o={})=>{ const f=o.fett?"F2":"F1", z=o.gr||10, col=o.farbe||[.12,.12,.13]; c+=`${col.join(" ")} rg BT /${f} ${z} Tf ${x} ${H-y} Td (${pe(t)}) Tj ET\n`; },
    flaeche:(x,y,w,h,col)=>{ c+=`${col.join(" ")} rg ${x} ${H-y-h} ${w} ${h} re f\n`; },
    linie:(x1,y1,x2,y2,col=[.82,.83,.85],d=.6)=>{ c+=`${col.join(" ")} RG ${d} w ${x1} ${H-y1} m ${x2} ${H-y2} l S\n`; },
    schraeg:(t)=>{ c+=`q 0.94 0.94 0.95 rg 0.766 0.643 -0.643 0.766 150 260 cm BT /F2 96 Tf 0 0 Td (${pe(t)}) Tj ET Q\n`; } };
  male(P,W,H);
  const obj=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${c.length} >>\nstream\n${c}endstream`];
  let out="%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; const off=[];
  obj.forEach((o,i)=>{ off.push(out.length); out+=`${i+1} 0 obj\n${o}\nendobj\n`; });
  const x=out.length; out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n`+off.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${obj.length+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  const u=new Uint8Array(out.length); for(let i=0;i<out.length;i++) u[i]=out.charCodeAt(i)&255; return new Blob([u],{type:"application/pdf"}); }
/* Briefkopf, Felderblock, Tabelle */
function demoPdfVorlage(titel,unter,felder,tab,schluss){ return demoPdfBauen((P,W)=>{
  const R=[.784,.063,.18], G=[.42,.43,.46];
  P.schraeg("BEISPIEL");
  P.flaeche(0,0,W,64,R); P.text(40,40,"Elektro Irrgang",{fett:1,gr:20,farbe:[1,1,1]}); P.text(W-230,34,"Hahner Weg 2 · 51545 Waldbröl",{gr:9,farbe:[1,1,1]}); P.text(W-230,48,"02291 4878 · info@elektro-irrgang.de",{gr:9,farbe:[1,1,1]});
  P.text(40,104,titel,{fett:1,gr:18}); if(unter) P.text(40,122,unter,{gr:10,farbe:G});
  let y=150; felder.forEach(([l,v],i)=>{ const x=i%2?310:40; if(i%2===0&&i) y+=36; P.text(x,y,l,{gr:8,farbe:G}); P.text(x,y+14,v||"–",{gr:11}); });
  y+=44; P.linie(40,y,W-40,y);
  if(tab){ y+=24; P.text(40,y,tab.t,{fett:1,gr:12}); y+=16; const sp=tab.sp;
    P.flaeche(40,y,W-80,20,[.95,.95,.96]); let x=46; tab.kopf.forEach((k,i)=>{ P.text(x,y+13,k,{fett:1,gr:8.5}); x+=sp[i]; }); y+=20;
    tab.zeilen.forEach(z=>{ let x=46; z.forEach((v,i)=>{ const schlecht=/nicht bestanden|Mangel/.test(v); P.text(x,y+14,v,{gr:9.5,farbe:schlecht?[.75,.1,.1]:undefined,fett:schlecht}); x+=sp[i]; }); y+=22; P.linie(40,y,W-40,y,[.9,.9,.92]); }); }
  (schluss||[]).forEach(([t,o])=>{ y+=o&&o.abstand?o.abstand:20; P.text(40,y,t,o||{}); });
  P.linie(40,780,W-40,780); P.text(40,796,"Beispiel aus dem Präsentationsmodus der Irrgang-Apps – kein echtes Protokoll.",{gr:8,farbe:G}); }); }
/* Demo-PDFs im echten Irrgang-Layout (pdfstil.js wie das EVSE-Prüfprotokoll); ohne jsPDF (offline) die einfache Ersatzfassung */
function demoWasserzeichen(d){ const N=d.getNumberOfPages(); for(let i=1;i<=N;i++){ d.setPage(i); d.setFont("helvetica","bold"); d.setFontSize(70); d.setTextColor(236,238,241); d.text("BEISPIEL",52,200,{angle:35}); } }
async function demoProtBlob(r){
  const k=DB.kunden&&DB.kunden.get(r.kundeId), st=r.standortId&&DB.standorte&&DB.standorte.get(r.standortId), b=r.baustelleId&&DB.baustellen&&DB.baustellen.get(r.baustelleId);
  const datum=String(r.datum||"").split("-").reverse().join("."), adr=x=>x?[x.strasse,[x.plz,x.ort].filter(Boolean).join(" ")].filter(Boolean).join(", "):"";
  let lib; try{ lib=await pdfLib(); }catch(e){ return demoProtBlobEinfach(r); }
  const d=new lib.jsPDF({unit:"mm",format:"a4"});
  if(r.app==="baustelle"){ const bn=(b&&b.name)||String(r.titel||"").split(" · ").pop();
    const S=pdfStil(d,{wasser:"BEISPIEL",titel:"Aufnahmeprotokoll",unter:[k&&k.name,bn].filter(Boolean).join(" | "),fuss:`Aufnahme vom ${datum}${r.auftragsnr?` | Auftrag ${r.auftragsnr}`:""}`});
    S.kopf(); S.abschnitt("Auftragsdaten");
    S.werte([["Kunde",k&&k.name],["Auftragsnr.",r.auftragsnr],["Adresse",adr(k)],["Kundennr.",k&&k.kdnr],["Baustelle",bn],["Ansprechpartner",k&&k.ansprech],["Datum",datum],["Aufgenommen von",r.von&&r.von.name]]);
    S.abschnitt("Bestand und Wünsche");
    S.tabelle(["Bereich","Befund","Wunsch / Hinweis"],[42,58,82],[["Hausanschluss","TN-C-S, 63 A","-"],["Zählerschrank","Platz für 1 Zählerfeld","neuer Zählerschrank nach TAB"],["Unterverteilung OG","nicht vorhanden","UV 3-reihig mit FI/LS"],["Außenbereich","1 Steckdose","Außensteckdose Terrasse"],["Netzwerk","keins","Cat 7 in jedes Zimmer, Patchfeld im HAR"]]);
    S.abschnitt("Vereinbarungen"); S.text("Baustrom über Zählerschrank Bestand. Leerrohre werden vom Bauherrn bauseits gestellt. Nächster Termin nach Rohbauabnahme.");
    S.abschnitt("Unterschriften"); S.y+=2; S.unterschriften([["Aufgenommen",r.von&&r.von.name,datum],["Kunde",k&&k.ansprech||k&&k.name,datum]]);
    return S.ende(); }
  const bad=r.ergebnis==="bad", art=r.art||"Prüfung";
  const S=pdfStil(d,{wasser:"BEISPIEL",titel:"Prüfprotokoll Ladeeinrichtungen",unter:`${art} | DIN VDE 0100-600 | DIN VDE 0105-100`,ehw:true,fuss:[k&&k.name,st&&st.name,`Prüfdatum ${datum}`].filter(Boolean).join(" | ")});
  S.kopf(); S.abschnitt("Auftragsdaten");
  S.werte([["Auftraggeber",[k&&k.name,adr(k)].filter(Boolean).join(", ")],["Auftragsnr.",r.auftragsnr||"-"],["Kundennr.",k&&k.kdnr],["Ansprechpartner",k&&k.ansprech],["Standort",st?[st.name,adr(st)].filter(Boolean).join(", "):"wie Auftraggeber"],["Ladepark","-"],
    ["Prüfdatum",datum],["Prüfer",r.pruefer||(r.von&&r.von.name)],["Messgerät","Wiha MFT one"],["Prüfadapter","Fluke FEV300"],["Art der Prüfung",art],["Netzform","TN-S | 230/400 V"]]);
  S.abschnitt("Prüfumfang"); S.text("Prüfung der Ladeeinrichtungen einschließlich Zuleitung ab Verteiler: Besichtigen, Erproben und Messen nach DIN VDE 0100-600 bzw. DIN VDE 0105-100 sowie Funktionsprüfung mit Prüfadapter.");
  S.abschnitt("Übersicht Ladestationen");
  S.tabelle(["Ladestation","Hersteller / Typ","Seriennummer","Ladepunkte","Ergebnis"],[40,58,40,24,20],[["Wallbox 1","Mennekes AMTRON 4Business","1347122205BK","1","ok"],["Wallbox 2","Mennekes AMTRON 4Business","1347122219BK","1",bad?"bad":"ok"]],4);
  S.abschnitt("Messwerte");
  S.tabelle(["Ladepunkt","R iso","R PE","Z s","RCD t / I","DC 6 mA","Ergebnis"],[26,24,22,22,30,24,34],[["Wallbox 1",">500 MOhm","0,21 Ohm","0,38 Ohm","24 ms | 21 mA","ok","ok"],["Wallbox 2",">500 MOhm",bad?"1,84 Ohm":"0,24 Ohm","0,41 Ohm","26 ms | 22 mA","ok",bad?"bad":"ok"]],6);
  S.abschnitt("Gesamtergebnis"); d.setFont("helvetica","bold"); d.setFontSize(10); d.setTextColor(20);
  d.text(pdfT(bad?"Mängel festgestellt - Beseitigung erforderlich.":"Keine Mängel festgestellt. Die Ladeeinrichtungen entsprechen den Anforderungen."),S.M,S.y); S.plakette(S.M+S.CW-1,S.y,bad?"bad":"ok"); S.y+=9;
  S.abschnitt("Festgestellte Mängel / Maßnahmen"); S.text(bad?"Wallbox 2: Schutzleiterwiderstand 1,84 Ohm zu hoch. PE-Anschluss in der Wallbox nachziehen, danach erneut messen.":"Keine.");
  S.abschnitt("Nächste Prüfung"); S.text("Empfohlen in 1 Jahr. Die Frist legt der Betreiber fest.");
  S.abschnitt("Unterschriften"); S.y+=2; S.unterschriften([["Prüfer",r.pruefer||(r.von&&r.von.name),datum],["Auftraggeber",k&&k.ansprech,datum]]);
  return S.ende(String(r.id).slice(-6).toUpperCase()); }
function demoProtBlobEinfach(r){
  const k=DB.kunden&&DB.kunden.get(r.kundeId), st=r.standortId&&DB.standorte&&DB.standorte.get(r.standortId), b=r.baustelleId&&DB.baustellen&&DB.baustellen.get(r.baustelleId);
  const datum=String(r.datum||"").split("-").reverse().join(".");
  if(r.app==="baustelle") return demoPdfVorlage("Aufnahmeprotokoll",(b&&b.name)||String(r.titel||"").split(" · ").pop(),
    [["Kunde",k&&k.name],["Auftrag",r.auftragsnr],["Adresse",k&&[k.strasse,[k.plz,k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ")],["Datum",datum],["Aufgenommen von",r.von&&r.von.name],["Ansprechpartner",k&&k.ansprech]],
    {t:"Bestand und Wünsche",kopf:["Bereich","Befund","Wunsch / Hinweis"],sp:[120,180,220],zeilen:[["Hausanschluss","TN-C-S, 63 A","–"],["Zählerschrank","Platz für 1 Zählerfeld","neuer Zählerschrank nach TAB"],["Unterverteilung OG","nicht vorhanden","UV 3-reihig mit FI/LS"],["Außenbereich","1 Steckdose","Außensteckdose Terrasse"],["Netzwerk","keins","Cat 7 in jedes Zimmer"]]},
    [["Unterschrift Kunde: liegt vor",{gr:10}]]);
  const bad=r.ergebnis==="bad", art=r.art||"Prüfung";
  return demoPdfVorlage("Prüfprotokoll Ladeeinrichtung",`${art} nach DIN VDE 0100-600 / 0105-100`,
    [["Kunde",k&&k.name],["Standort",(st&&st.name)||"–"],["Datum",datum],["Prüfer",r.pruefer||(r.von&&r.von.name)],["Prüfgeräte","Wiha MFT one, Fluke FEV300"],["Ergebnis",bad?"nicht bestanden":"bestanden"]],
    {t:"Messwerte",kopf:["Ladepunkt","R iso","R PE","Z s","RCD","Ergebnis"],sp:[90,80,70,70,110,100],zeilen:[["LP 1 · 22 kW",">500 MOhm","0,21 Ohm","0,38 Ohm","24 ms · DC ok","bestanden"],["LP 2 · 22 kW",">500 MOhm",bad?"1,84 Ohm":"0,24 Ohm","0,41 Ohm","26 ms · DC ok",bad?"nicht bestanden":"bestanden"]]},
    bad?[["Mangel: Schutzleiterwiderstand LP 2 zu hoch – Anschluss PE am Ladepunkt nachziehen, danach erneut messen.",{fett:1,farbe:[.75,.1,.1],abstand:28}]]:[["Die Ladeeinrichtung entspricht den anerkannten Regeln der Technik.",{abstand:28}]]); }
async function demoBild(art){
  const c=document.createElement("canvas"); c.width=800; c.height=600; const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,0,600); g.addColorStop(0,"#D9D6CF"); g.addColorStop(1,"#B9B4AA"); x.fillStyle=g; x.fillRect(0,0,800,600);
  if(art==="leuchte"){ x.fillStyle="#EDEBE6"; x.fillRect(250,180,300,120); x.fillStyle="#2E7D32"; x.fillRect(300,205,200,70); x.fillStyle="#fff"; x.font="bold 40px sans-serif"; x.fillText("NOTAUSGANG",300,252); x.fillStyle="rgba(0,0,0,.25)"; x.fillRect(250,300,300,10); }
  else { x.fillStyle="#E9E7E2"; x.fillRect(180,60,440,480); x.fillStyle="#9C9890"; x.fillRect(180,60,440,10);
    for(let rw=0;rw<(art==="zaehler"?2:4);rw++){ const y=110+rw*(art==="zaehler"?200:105); x.fillStyle="#C7C3BB"; x.fillRect(210,y,380,art==="zaehler"?160:80);
      if(art==="zaehler"&&rw===0){ x.fillStyle="#2B2B2E"; x.fillRect(320,y+20,160,120); x.fillStyle="#7BD88F"; x.fillRect(340,y+40,120,30); }
      else for(let i=0;i<(art==="zaehler"?12:12);i++){ x.fillStyle=i%4===0?"#3A6FB0":"#F4F2EE"; x.fillRect(222+i*30,y+12,24,art==="zaehler"?130:56); x.fillStyle="#2B2B2E"; x.fillRect(230+i*30,y+28,8,14); } } }
  x.fillStyle="rgba(200,16,46,.85)"; x.fillRect(0,540,800,60); x.fillStyle="#fff"; x.font="bold 26px sans-serif"; x.fillText("Beispielfoto (Demo)",24,580);
  return await new Promise(ok=>c.toBlob(b=>ok(b),"image/jpeg",.82)); }
/* Inhalte der Beispiel-Dokumente: Angebot LED-Hallenbeleuchtung (Nordhang), Übersichtsschaltplan UV-A1 (Nordhang, Verwaltung 1. OG) */
const DEMO_ANG={kunde:"Kunststoffwerk Nordhang GmbH",betreff:"Hallenbeleuchtung Halle 2 auf LED umrüsten",nr:"26-0115",ansprech:"Herr Albers",
  pos:[["1","LED-Hallenstrahler 150 W, 4000 K, DALI, inkl. Montage auf Hubsteiger","48 Stück","10.560,00 EUR"],["2","Demontage und Entsorgung der Leuchtstofflampen-Hallenleuchten","48 Stück","1.440,00 EUR"],
    ["3","DALI-Gateway und Präsenzmelder je Gang","6 Stück","2.280,00 EUR"],["4","Einmessen, Lichtszenen, Dokumentation","1 psch.","860,00 EUR"]],
  summe:"Summe netto 15.140,00 EUR | zzgl. 19 % MwSt. 2.876,60 EUR | Gesamt 18.016,60 EUR",netto:"15.140,00 €"};
/* Weitere Beispiel-Angebote (16.12.2026) – Summen: 2.480 + 312 + 1.150 + 640 + 380 = 4.962,00; 19 % = 942,78; gesamt 5.904,78 */
const DEMO_ANG_X={schmidt:{kunde:"Thomas und Sabine Schmidt",betreff:"Zählerschrank erneuern, neuer APZ",nr:"26-0131",ansprech:"Thomas Schmidt",
  pos:[["1","Zählerschrank 3 Felder mit APZ (Hager), Lieferung und Montage","1 Stück","2.480,00 EUR"],["2","Zählerleitung NYY-J 5×16 mm² erneuern, inkl. Muffen","8 m","312,00 EUR"],["3","Stromkreise beider Wohnungen umklemmen, SLS-Schalter 35 A","1 psch.","1.150,00 EUR"],
    ["4","Potentialausgleich und Erdung erneuern","1 psch.","640,00 EUR"],["5","Anmeldung Netzbetreiber, Messung, Dokumentation","1 psch.","380,00 EUR"]],
  summe:"Summe netto 4.962,00 EUR | zzgl. 19 % MwSt. 942,78 EUR | Gesamt 5.904,78 EUR",netto:"4.962,00 €"},
  wurm:{kunde:"Bäckerei Wurm GmbH",betreff:"Rahmenvereinbarung Notdienst Backstube",nr:"RV-25-004",ansprech:"Bernd Wurm",
  pos:[["1","Notdienstpauschale nachts (22–6 Uhr) inkl. Anfahrt","je Einsatz","145,00 EUR"],["2","Arbeitszeit Monteur nachts","je Std.","98,00 EUR"],["3","Arbeitszeit Monteur tagsüber","je Std.","72,00 EUR"],["4","Material","nach Verbrauch","–"]],
  summe:"Preise netto je Einsatz, zzgl. 19 % MwSt. Abrechnung je angefangene halbe Stunde.",netto:"je Einsatz"}};
const DEMO_SP={kunde:"Kunststoffwerk Nordhang GmbH",ort:"Werk Rommelsdorf, Bauteil A, 1. OG",vt:"UV-A1 (Einspeisung NSHV Q 3)",
  zeilen:[["F 1.0","40 A / 30 mA","Typ A","RCD Büros A 1.01–1.05","–"],["F 1.0.1","B10","F 1.0","Licht Büros A 1.01–1.05","NYM-J 3x1,5"],["F 1.0.2","B16","F 1.0","Steckdosen Geschäftsführung, Sekretariat","NYM-J 3x2,5"],
    ["F 1.0.3","B16","F 1.0","Steckdosen Einkauf","NYM-J 3x2,5"],["F 1.0.4","B16","F 1.0","Steckdosen Vertrieb","NYM-J 3x2,5"],["F 2.0","40 A / 30 mA","Typ A","RCD Buchhaltung, Besprechung, Teeküche","–"],
    ["F 2.0.1","B16","F 2.0","Steckdosen Buchhaltung","NYM-J 3x2,5"],["F 2.0.3","B16","F 2.0","Teeküche Arbeitsfläche","NYM-J 3x2,5"],["F 4.1","B16","–","Netzwerkschrank 1. OG","NYM-J 3x2,5"]]};
async function demoDateiBlob(d){ if(!d||!d.demo) return null; const a=d.demoArt, A=(d.demoAng&&DEMO_ANG_X[d.demoAng])||DEMO_ANG, SP=DEMO_SP;
  if(a==="angebot"||a==="schaltplan"){ try{ const lib=await pdfLib(), doc=new lib.jsPDF({unit:"mm",format:"a4"}), heute=new Date().toLocaleDateString("de-DE");
    if(a==="angebot"){ const S=pdfStil(doc,{wasser:"BEISPIEL",titel:"Angebot",unter:`${A.kunde} | ${A.betreff}`,fuss:"Angebot "+A.nr}); S.kopf(); S.abschnitt("Angebotsdaten");
      S.werte([["Kunde",A.kunde],["Angebot",A.nr],["Datum",heute],["Gültig","30 Tage"],["Ansprechpartner",A.ansprech],["Bearbeiter","Büro"]]); S.abschnitt("Positionen");
      S.tabelle(["Pos.","Leistung","Menge","Preis netto"],[14,110,26,32],A.pos);
      S.abschnitt("Summe"); S.text(A.summe); return S.ende(); }
    const S=pdfStil(doc,{wasser:"BEISPIEL",titel:"Übersichtsschaltplan",unter:`${SP.kunde} | ${SP.ort}`,fuss:"Stand "+heute}); S.kopf(); S.abschnitt(SP.vt);
    S.tabelle(["BMK","Schutzorgan","RCD","Stromkreis","Leitung"],[18,30,18,78,38],SP.zeilen);
    return S.ende(); }catch(e){} }
  if(a==="angebot") return demoPdfVorlage("Angebot "+A.nr,A.betreff,[["Kunde",A.kunde],["Datum",new Date().toLocaleDateString("de-DE")],["Gültig bis","30 Tage"],["Ansprechpartner",A.ansprech]],
    {t:"Positionen",kopf:["Pos.","Leistung","Menge","Preis"],sp:[40,300,70,100],zeilen:A.pos.map(z=>[z[0],z[1].slice(0,52),z[2],z[3].replace(" EUR"," €")])},[["Summe netto: "+A.netto,{fett:1,gr:12,abstand:28}]]);
  if(a==="schaltplan") return demoPdfVorlage("Übersichtsschaltplan UV-A1",SP.ort,[["Kunde",SP.kunde],["Stand",new Date().toLocaleDateString("de-DE")]],
    {t:"Stromkreise "+SP.vt,kopf:["BMK","Schutz","Stromkreis"],sp:[60,90,340],zeilen:SP.zeilen.map(z=>[z[0],z[1],z[3]])});
  return await demoBild(a); }
