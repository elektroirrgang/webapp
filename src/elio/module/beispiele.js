  /* ===== Beispielmodus (Max 12.12.2026): Ist die Demo an (demoAn), zeigt Elio Beispielchats und geplante Aufgaben, Routinen und Workflows.
     Alles mit demo:true markiert, wird nie abgeglichen und verschwindet, sobald die Demo aus ist. ===== */
  function elioDemoAn(){ try{ return typeof demoAn==="function"&&demoAn(); }catch(e){ return false; } }
  function elioDemoChatListe(){ const j=Date.now(), h=36e5, T=864e5, M=(von,text,z)=>({von,text,z});
    return [
      {id:"demo-c1",titel:"Spannungsfall Zuleitung Garage",zeit:j-2*h,verlauf:[
        M("ich","Rechne mir mal den Spannungsfall für die Zuleitung zur Garage bei Kessler: 30 m NYM-J 3×2,5, 16 A, 230 V.",j-2*h),
        M("elio","Gern – hier die Rechnung:\n\n```rechnung\ntitel: Spannungsfall | Wechselstrom, Kupfer\ngegeben: l = 30 m; A = 2,5 mm^2; I = 16 A; U = 230 V; \\kappa = 56 m/(Ω·mm^2)\nschritt: Leitungswiderstand\nformel: R = \\frac{2 \\cdot l}{\\kappa \\cdot A}\neinsetzen: R = \\frac{2 \\cdot 30 m}{56 \\cdot 2,5 mm^2}\nrechne: 2*30/(56*2.5)\nergebnis: R = 0,428571429 Ω\nschritt: Spannungsfall\nformel: \\Delta U = I \\cdot R\neinsetzen: \\Delta U = 16 A \\cdot 0,428571429 Ω\nrechne: 16*R\nergebnis: \\Delta U = 6,857142857 V\nformel: \\Delta u = \\frac{\\Delta U}{U} \\cdot 100 %\nrechne: 6.857142857/230*100\nergebnis: \\Delta u = 2,981366460 %\nfazit: warn | \\Delta u ≈ 2,98 % | knapp unter 3 % – bei längerer Leitung auf 4 mm² gehen\n```\n\nWenn die Leitung länger wird als geplant, nimm lieber 4 mm².",j-2*h+4e4)]},
      {id:"demo-c2",titel:"Was steht morgen an?",zeit:j-5*h,verlauf:[
        M("ich","Was steht morgen bei uns an?",j-5*h),
        M("elio","Morgen sind drei Dinge eingeplant:\n\n- **7:30 Uhr – Ausbau Dachgeschoss (Kessler):** Zuleitung Durchlauferhitzer NYM-J 5×6 ziehen, UV OG/DG F 4 setzen. Dabei: A. Brandl, M. Pevec.\n- **10:00 Uhr – Kunststoffwerk Nordhang:** Abstimmung Halle 4 mit dem Arburg-Service, Anmeldung beim Pförtner.\n- **14:00 Uhr – Wiederholungsprüfung Wallbox** im Ladepark Mitarbeiterparkplatz.\n\nOffen ist noch die Materialanforderung für die Kabelrinne Halle 4 – soll ich die an EGU schicken?",j-5*h+3e4)]},
      {id:"demo-c3",titel:"RCD löst bei Kessler aus",zeit:j-T-3*h,verlauf:[
        M("ich","Bei Kessler fliegt der RCD im OG immer, wenn die Waschmaschine schleudert. Wie gehe ich vor?",j-T-3*h),
        M("elio","So würde ich vorgehen:\n\n1. **Eingrenzen:** Waschmaschine an eine andere Steckdose mit eigenem RCD – löst es dort auch aus, liegt es am Gerät.\n2. **Ableitstrom messen:** Differenzstrom der Waschmaschine mit der Zange messen, im Schleudergang. Ab etwa 30 % des Bemessungsdifferenzstroms (also rund 9 mA bei 30 mA) wird es knapp.\n3. **Isolationswiderstand** des Stromkreises messen (Gerät abgeklemmt).\n4. **Summe der Ableitströme** am RCD prüfen – hängen noch PC, Router oder LED-Treiber mit dran?\n\nWenn der Stromkreis sauber ist und die Maschine allein über 9 mA kommt: Kunden auf einen Gerätedefekt hinweisen, ggf. eigener RCD Typ A/F für die Waschmaschine.",j-T-3*h+5e4),
        M("ich","Danke, war tatsächlich die Waschmaschine 👍",j-T-2*h)]},
      {id:"demo-c4",titel:"Berichtsheft KW 50",zeit:j-2*T,verlauf:[
        M("ich","Hilf mir beim Wochenbericht: Diese Woche KNX-Bewegungsmelder im DG Kessler eingebaut und in der ETS programmiert.",j-2*T),
        M("elio","Hier ein Vorschlag für den Wochenbericht:\n\n**Thema: Inbetriebnahme eines KNX-Präsenzmelders**\n\nIn dieser Woche habe ich im Dachgeschoss eines Einfamilienhauses einen KNX-Präsenzmelder montiert und in Betrieb genommen. Zuerst habe ich die Busleitung angeschlossen und die physikalische Adresse in der ETS vergeben (Linie 1.2). Danach habe ich die Parameter eingestellt: Nachlaufzeit 5 Minuten, Helligkeitsschwelle 300 lx. Die Gruppenadressen für Licht schalten und Status habe ich mit dem Schaltaktor verknüpft.\n\nBeim Test hat der Melder zuverlässig geschaltet. Gelernt habe ich, dass die Montagehöhe und der Erfassungsbereich vorher im Plan geprüft werden müssen.",j-2*T+6e4)]}
    ].map(c=>Object.assign(c,{demo:true,geraete:[],bezug:null}));
  }
  /* Beispielchats einhängen bzw. wieder entfernen – läuft vor jedem Füllen der Seitenleiste */
  function elioDemoChats(){ const an=elioDemoAn(), hat=(ELIO.chats||[]).some(c=>c.demo);
    if(an){ const weg=elioWegAlle(), da=new Set(ELIO.chats.map(c=>String(c.id)));
      const neu=elioDemoChatListe().filter(c=>!da.has(c.id)&&!weg[c.id]); if(neu.length){ ELIO.chats=[...ELIO.chats,...neu].sort((a,b)=>(b.zeit||0)-(a.zeit||0)); } }
    else if(hat){ ELIO.chats=ELIO.chats.filter(c=>!c.demo); if(ELIO.chatId&&String(ELIO.chatId).startsWith("demo-")){ ELIO.verlauf=[]; ELIO.chatId=null; } try{ localStorage.setItem("elio_chats",JSON.stringify(ELIO.chats)); }catch(e){} } }
  /* Beispiele für Geplant */
  function elioDemoGeplant(){ const j=Date.now(), T=864e5, tag=(t,u)=>{ const d=new Date(j+t*T); if(u){ const [h,m]=u.split(":"); d.setHours(+h,+m,0,0); return d.toISOString(); } return d.toISOString().slice(0,10); };
    const d=o=>Object.assign({demo:true,z:j-3*T},o);
    return {
      aufgaben:[d({id:"demo-a1",titel:"Materialanforderung Kabelrinne Halle 4 an EGU",faellig:tag(0,"15:00"),erinnern:true}),
        d({id:"demo-a2",titel:"Prüfprotokoll Wallbox Kessler an den Chef",faellig:tag(-1,"16:00"),elio:true,anweisung:"Schick das fertige Prüfprotokoll der Wallbox Kessler mit kurzer Zusammenfassung an info@elektro-irrgang.de."}),
        d({id:"demo-a3",titel:"Angebot UV Halle 4 nachfassen",faellig:tag(2),erinnern:true}),
        d({id:"demo-a4",titel:"Schlüsselsafe-Code Kessler ins Projekt eintragen",faellig:tag(5)}),
        d({id:"demo-a5",titel:"Fotos Leerrohre DG hochladen",faellig:tag(-2),erledigt:j-2*T})],
      routinen:[d({id:"demo-r1",name:"Morgen-Briefing",tage:[0,1,2,3,4],zeit:"07:00",quellen:["mail","kalender","aufgaben"],ergebnis:"chat",an:true,letzter:j-T,
          anweisung:"Sieh dir alle Mails seit gestern Feierabend an, sortiere sie nach Wichtigkeit und fass die wichtigen kurz zusammen. Sag mir danach, welche Termine und Aufgaben heute anstehen.",bloecke:ELIO_GP_VORLAGEN.routinen[0].bloecke}),
        d({id:"demo-r2",name:"Prüffristen der Woche",tage:[0],zeit:"07:30",quellen:["kunden","kalender"],ergebnis:"chat",an:true,letzter:j-T,bloecke:ELIO_GP_VORLAGEN.routinen[2].bloecke}),
        d({id:"demo-r3",name:"Berichtsheft-Erinnerung",tage:[4],zeit:"13:00",quellen:["aufgaben"],ergebnis:"hinweis",an:false,bloecke:ELIO_GP_VORLAGEN.routinen[1].bloecke})],
      workflows:[d({id:"demo-w1",name:"Protokoll an den Chef",wenn:"protokoll",dann:"chef",an:true,bloecke:ELIO_GP_VORLAGEN.workflows[0].bloecke}),
        d({id:"demo-w2",name:"Kundenmail zusammenfassen",wenn:"mail",dann:"zusammen",an:true,bloecke:ELIO_GP_VORLAGEN.workflows[2].bloecke})]}; }
