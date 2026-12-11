  /* Elio-Modul Daten – Rechner-Karten (art "rechner"): Energieberechnungen für Kunden-Vorbereitung.
     „pv“: PV-Anlage mit Speicher, Wärmepumpe und E-Auto – Stundensimulation über ein Jahr (8.760 h) mit typischem Haushalts-Lastprofil
     und Wetterwechsel (sonnige/trübe Tage); daraus Eigenverbrauch, Autarkie, Einspeisung, Ersparnis und Amortisation über 25 Jahre.
     „wallbox“: Ladeleistung, Strom je Phase, Absicherung, Ladezeit, Spannungsfall, Hausanschluss-Reserve, Kosten pro Jahr und Vergleich Verbrenner.
     Werte: Eingabe in der Karte, von Elio (werte) oder aus einer verknüpften Tabelle (Zeilen „Name | Wert“, auch aus Excel).
     Rechenweg immer mit ungerundeten Zwischenergebnissen. Wird von daten.js genutzt (gleicher Gültigkeitsbereich). Stil: daten.css */
  /* Standardwerte Stand 11.12.2026: Einspeisevergütung Teileinspeisung (Inbetriebnahme 01.08.–31.12.2026) bis 10 kWp 7,70 ct, 10–40 kWp 6,66 ct;
     Haushaltsstrompreis Durchschnitt 1. Halbjahr 2026 37,97 ct/kWh (Destatis); spezifischer Ertrag NRW-Faustwert 950 kWh/kWp (gutes Jahr bis ca. 1.035) */
  const ELIO_RE_STAND="Standardwerte Stand 11.12.2026";
  const ELIO_RECHNER={
    pv:{name:"PV-Anlage mit Speicher",kurz:"PV-Rechner",felder:[
      ["Anlage","kwp","Anlagengröße","kWp",10],["Anlage","ertrag","Ertrag je kWp (Süd)","kWh",950],["Anlage","ausrichtung","Ausrichtung","",1,[[1,"Süd"],[0.95,"SO/SW"],[0.8,"Ost-West"]]],
      ["Anlage","speicher","Speicher (nutzbar)","kWh",10],
      ["Verbrauch","haushalt","Haushalt","kWh/Jahr",4500],["Verbrauch","wp","Wärmepumpe","kWh/Jahr",0],["Verbrauch","ekm","E-Auto Fahrleistung","km/Jahr",0],
      ["Verbrauch","everb","E-Auto Verbrauch","kWh/100 km",18],["Verbrauch","zuhause","Auto tagsüber zu Hause","%",30],
      ["Preise","strompreis","Strompreis","ct/kWh",37.97],["Preise","verguetung","Einspeisevergütung (leer = EEG)","ct/kWh",""],["Preise","kosten_pv","Kosten PV","€/kWp",1300],
      ["Preise","kosten_sp","Kosten Speicher","€/kWh",600],["Preise","steigerung","Strompreis-Steigerung","%/Jahr",2],["Preise","betrieb","Betriebskosten","€/Jahr",150]]},
    wallbox:{name:"Wallbox und E-Auto",kurz:"Wallbox-Rechner",felder:[
      ["Laden","leistung","Ladeleistung","kW",11,[[3.7,"3,7"],[7.4,"7,4"],[11,"11"],[22,"22"]]],["Laden","akku","Akku","kWh",60],["Laden","von","Laden von","%",20],["Laden","bis","Laden bis","%",80],
      ["Laden","verlust","Ladeverluste","%",10],
      ["Fahren","km","Fahrleistung","km/Jahr",15000],["Fahren","verbrauch","Verbrauch","kWh/100 km",18],["Fahren","strompreis","Strompreis","ct/kWh",37.97],
      ["Fahren","pvanteil","Anteil Solarstrom","%",0],["Fahren","verguetung","Einspeisevergütung (entgeht)","ct/kWh",7.7],["Fahren","benzin","Verbrenner","l/100 km",7],["Fahren","benzinpreis","Kraftstoffpreis","€/l",1.75],
      ["Anschluss","laenge","Leitungslänge","m",15],["Anschluss","quer","Querschnitt","mm²",6],["Anschluss","hak","Hausanschluss-Sicherung","A",63],["Anschluss","last","Gleichzeitige Last ohne Wallbox","kW",15]]}};
  /* Zahl ungerundet für den Rechenweg */
  const elioReU=v=>typeof v==="number"&&isFinite(v)?v.toLocaleString("de-DE",{maximumFractionDigits:6}):String(v);
  const elioReR=(v,n)=>(Math.round(v*Math.pow(10,n||0))/Math.pow(10,n||0)).toLocaleString("de-DE",{maximumFractionDigits:n||0});
  /* Eingaben: Standard < Karte (Eingabe/Elio) < verknüpfte Tabelle (Zeilen Name | Wert) */
  function elioReWerte(k){ const R=ELIO_RECHNER[k.rechner]; if(!R) return {w:{},aus:{}}; const w={}, aus={}, e=k.werte||{};
    R.felder.forEach(f=>{ const v=e[f[1]]; w[f[1]]=v!=null&&v!==""&&isFinite(+v)?+v:f[4]; });
    const q=elioDtTab(k); if(q){ const T=elioDtTbZeilen(q), norm=s=>String(s||"").toLowerCase().replace(/\(.*?\)|[^a-zäöüß0-9]/g,"");
      [T.spalten,...T.zeilen].forEach(z=>{ if(!z||z.length<2) return; const n=norm(z[0]); const f=R.felder.find(f=>norm(f[1])===n||norm(f[2])===n); const v=elioDtZahl(z[1]); if(f&&v!=null){ w[f[1]]=v; aus[f[1]]=q.titel; } }); }
    return {w,aus}; }
  /* ---------- PV: Stundensimulation ---------- */
  const ELIO_RE_MON=[2.6,4.6,8.0,11.2,12.6,12.7,13.0,11.6,9.0,6.2,3.0,2.1],   /* Anteil am Jahresertrag je Monat (Süd, ca. 30°, Mitteleuropa) */
    ELIO_RE_TAG=[8.3,9.8,11.8,13.8,15.6,16.5,16.1,14.6,12.6,10.6,8.8,7.9],      /* Tageslänge in h (51° N) */
    ELIO_RE_SAIS=[1.15,1.1,1.05,0.97,0.93,0.88,0.88,0.9,0.95,1.02,1.08,1.12],  /* Haushalt: Winter mehr */
    ELIO_RE_WP=[16,14,12,8,4,2,2,2,3,8,13,16],                                  /* Wärmepumpe: Anteil je Monat in % */
    ELIO_RE_H0=[0.53,0.42,0.38,0.36,0.36,0.42,0.6,0.85,0.95,0.95,0.97,1.05,1.15,1.05,0.95,0.9,0.95,1.15,1.45,1.6,1.55,1.4,1.15,0.8], /* Haushalt-Tagesgang */
    ELIO_RE_MT=[31,28,31,30,31,30,31,31,30,31,30,31];
  function elioReSim(p,cap){ const pvJahr=p.kwp*p.ertrag*p.ausrichtung, ms=ELIO_RE_MON.reduce((a,b)=>a+b,0), h0=ELIO_RE_H0.reduce((a,b)=>a+b,0);
    const saisSum=ELIO_RE_SAIS.reduce((a,b,m)=>a+b*ELIO_RE_MT[m],0), wps=ELIO_RE_WP.reduce((a,b)=>a+b,0), autoJahr=p.ekm*p.everb/100/0.9, autoTag=autoJahr/365;
    const pmax=Math.max(cap*0.5,cap?2.5:0), eta=0.92; let soc=0, d=0;
    const S={pv:pvJahr,haus:p.haushalt,wp:p.wp,auto:autoJahr,direkt:0,speicher:0,lade:0,ein:0,netz:0,erz:Array(12).fill(0),verb:Array(12).fill(0),eigen:Array(12).fill(0)};
    for(let m=0;m<12;m++){ const pvM=pvJahr*ELIO_RE_MON[m]/ms, dl=ELIO_RE_TAG[m], hausTag=p.haushalt*ELIO_RE_SAIS[m]/saisSum, wpTag=p.wp*ELIO_RE_WP[m]/wps/ELIO_RE_MT[m];
      const form=Array.from({length:24},(_,h)=>{ const t=h+0.5-(13-dl/2); return t>0&&t<dl?Math.sin(Math.PI*t/dl):0; }), fs=form.reduce((a,b)=>a+b,0)||1;
      for(let i=0;i<ELIO_RE_MT[m];i++,d++){ const sonnig=(d*7919)%100<40, pvTag=pvM/ELIO_RE_MT[m]*(sonnig?1:0.3)/0.58, daheim=(d*104729)%100<p.zuhause; let autoRest=autoTag, abend=autoTag;
        for(let h=0;h<24;h++){ const pv=pvTag*form[h]/fs; let last=hausTag*ELIO_RE_H0[h]/h0+wpTag/24;
          if(h>=18&&h<22){ last+=(daheim?abend:autoTag)/4; }
          let ueb=pv-last;
          if(ueb>0&&daheim&&h>=9&&h<17&&autoRest>0){ const c=Math.min(ueb,autoRest,11); autoRest-=c; ueb-=c; last+=c; }
          if(h===17) abend=autoRest;
          let eigen;
          if(ueb>=0){ const ch=Math.min(ueb,pmax,cap-soc); soc+=ch; S.lade+=ch; S.ein+=ueb-ch; eigen=last; S.direkt+=last; }
          else { const bedarf=-ueb, dis=Math.min(bedarf,pmax,soc*eta); soc-=dis/eta; S.speicher+=dis; S.netz+=bedarf-dis; S.direkt+=pv; eigen=pv+dis; }
          S.erz[m]+=pv; S.verb[m]+=last; S.eigen[m]+=eigen; } } }
    S.gesamt=S.verb.reduce((a,b)=>a+b,0); S.eigenGes=S.direkt+S.speicher; return S; }
  const elioReVerg=kwp=>kwp<=10?7.70:(10*7.70+(Math.min(kwp,40)-10)*6.66)/Math.min(kwp,40);
  function elioRePV(p){ const S=elioReSim(p,p.speicher), S0=p.speicher?elioReSim(p,0):S, verg=p.verguetung===""||p.verguetung==null||!isFinite(+p.verguetung)?elioReVerg(p.kwp):+p.verguetung;
    const autark=S.gesamt?S.eigenGes/S.gesamt:0, evq=S.pv?(S.direkt+S.lade)/S.pv:0, autark0=S0.gesamt?S0.eigenGes/S0.gesamt:0, invest=p.kwp*p.kosten_pv+p.speicher*p.kosten_sp;
    const jahr=y=>{ const deg=Math.pow(0.995,y-1), preis=p.strompreis*Math.pow(1+p.steigerung/100,y-1); return S.eigenGes*deg*preis/100+(y<=20?S.ein*deg*verg/100:0)-p.betrieb; };
    const erst=jahr(1); let kum=-invest, amort=null; const K=[Math.round(kum)];
    for(let y=1;y<=25;y++){ const v=jahr(y), alt=kum; kum+=v; K.push(Math.round(kum)); if(amort==null&&kum>=0) amort=y-1+(-alt)/v; }
    const M=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
    const weg=[
      ["Jahresertrag = kWp × Ertrag je kWp × Ausrichtung",`${elioReU(p.kwp)} × ${elioReU(p.ertrag)} × ${elioReU(p.ausrichtung)} = ${elioReU(S.pv)} kWh`],
      ["E-Auto = km × kWh/100 km ÷ 100 ÷ 0,9 (Ladeverlust)",`${elioReU(p.ekm)} × ${elioReU(p.everb)} ÷ 100 ÷ 0,9 = ${elioReU(S.auto)} kWh`],
      ["Verbrauch = Haushalt + Wärmepumpe + E-Auto",`${elioReU(p.haushalt)} + ${elioReU(p.wp)} + ${elioReU(S.auto)} = ${elioReU(S.gesamt)} kWh`],
      ["Simulation 8.760 Stunden: direkt genutzt",`${elioReU(S.direkt)} kWh`],["… in den Speicher geladen",`${elioReU(S.lade)} kWh`],["… aus dem Speicher genutzt (nach Verlusten, Wirkungsgrad 0,92)",`${elioReU(S.speicher)} kWh`],["… eingespeist",`${elioReU(S.ein)} kWh`],["… aus dem Netz",`${elioReU(S.netz)} kWh`],
      ["Autarkie = Eigenverbrauch ÷ Verbrauch",`${elioReU(S.eigenGes)} ÷ ${elioReU(S.gesamt)} = ${elioReU(autark)}`],
      ["Eigenverbrauchsquote = (direkt + in den Speicher) ÷ Ertrag",`(${elioReU(S.direkt)} + ${elioReU(S.lade)}) ÷ ${elioReU(S.pv)} = ${elioReU(evq)}`],
      ["Einspeisevergütung"+(p.verguetung===""||p.verguetung==null?" (EEG, Teileinspeisung)":""),`${elioReU(verg)} ct/kWh`],
      ["Ersparnis Jahr 1 = Eigenverbrauch × Strompreis + Einspeisung × Vergütung − Betrieb",`${elioReU(S.eigenGes)} × ${elioReU(p.strompreis/100)} + ${elioReU(S.ein)} × ${elioReU(verg/100)} − ${elioReU(p.betrieb)} = ${elioReU(erst)} €`],
      ["Investition = kWp × €/kWp + Speicher × €/kWh",`${elioReU(p.kwp)} × ${elioReU(p.kosten_pv)} + ${elioReU(p.speicher)} × ${elioReU(p.kosten_sp)} = ${elioReU(invest)} €`],
      ["Amortisation (Strompreis +"+elioReU(p.steigerung)+" %/Jahr, Modul-Alterung 0,5 %/Jahr)",amort==null?"nicht innerhalb von 25 Jahren":`${elioReU(amort)} Jahre`]];
    return {kpis:[["Jahresertrag",elioReR(S.pv),"kWh",""],["Autarkie",elioReR(autark*100),"%",p.speicher?`ohne Speicher ${elioReR(autark0*100)} %`:""],["Eigenverbrauch",elioReR(evq*100),"%","vom Solarstrom"],
        ["Ersparnis 1. Jahr",elioReR(erst),"€",""],["Amortisation",amort==null?"> 25":elioReR(amort,1),"Jahre",""],["Investition",elioReR(invest),"€","grob geschätzt"]],
      charts:[{titel:"Erzeugung und Verbrauch je Monat",typ:"balken",beschriftungen:M,reihen:[{name:"Solarstrom",werte:S.erz.map(v=>Math.round(v))},{name:"Verbrauch",werte:S.verb.map(v=>Math.round(v))}],einheit:"kWh",breit:true},
        {titel:"Wohin der Solarstrom geht",typ:"ring",beschriftungen:["Direkt genutzt","In den Speicher","Eingespeist"],reihen:[{name:"kWh",werte:[Math.round(S.direkt),Math.round(S.lade),Math.round(S.ein)]}],einheit:"kWh"},
        {titel:"Ersparnis über 25 Jahre (abzüglich Investition)",typ:"flaeche",beschriftungen:K.map((_,i)=>String(i)),reihen:[{name:"Stand",werte:K}],einheit:"€"}],
      weg,hinweise:["Näherung mit typischem Haushalts-Lastprofil und Wetterwechsel – ersetzt keine Auslegung mit echten Lastgängen.",
        "Einspeisevergütung nach EEG für Inbetriebnahme bis 31.12.2026"+(p.kwp>40?"; über 40 kWp nicht hinterlegt – bitte selbst eintragen":"")+"; ab Jahr 21 ohne Vergütung gerechnet.",
        "Ohne Steuern, Förderung und Finanzierung. Preise sind Annahmen und gehören ins Angebot."]}; }
  /* ---------- Wallbox ---------- */
  function elioReWB(p){ const P=p.leistung, drei=P>7.4, I=drei?P*1000/(Math.sqrt(3)*400):P*1000/230, ls=[16,20,25,32,40,50,63].find(x=>x>=I-1e-9)||63;
    const netto=P*(1-p.verlust/100), energieLad=p.akku*(p.bis-p.von)/100, zeit=netto?energieLad/netto:0;
    const jahr=p.km*p.verbrauch/100/(1-p.verlust/100), pv=Math.min(100,Math.max(0,p.pvanteil))/100, kosten=jahr*((1-pv)*p.strompreis+pv*p.verguetung)/100;
    const verbr=p.km*p.benzin/100*p.benzinpreis, kappa=56, du=drei?Math.sqrt(3)*I*p.laenge/(kappa*p.quer):2*I*p.laenge/(kappa*p.quer), duP=du/(drei?400:230)*100;
    const pha=Math.sqrt(3)*400*p.hak/1000, reserve=pha-p.last-P, faust=I<=16?2.5:I<=25?4:I<=32?6:10;
    const weg=[[`Strom je Phase = P ÷ ${drei?"(√3 × 400 V)":"230 V"}`,`${elioReU(P*1000)} ÷ ${drei?elioReU(Math.sqrt(3)*400):"230"} = ${elioReU(I)} A`],
      ["Ladezeit = Akku × (bis − von) ÷ (Ladeleistung × (1 − Verluste))",`${elioReU(p.akku)} × ${elioReU((p.bis-p.von)/100)} ÷ (${elioReU(P)} × ${elioReU(1-p.verlust/100)}) = ${elioReU(zeit)} h`],
      ["Strom pro Jahr = km × kWh/100 km ÷ 100 ÷ (1 − Verluste)",`${elioReU(p.km)} × ${elioReU(p.verbrauch)} ÷ 100 ÷ ${elioReU(1-p.verlust/100)} = ${elioReU(jahr)} kWh`],
      ["Kosten pro Jahr = kWh × (Netzanteil × Strompreis + Solaranteil × Vergütung)",`${elioReU(jahr)} × (${elioReU(1-pv)} × ${elioReU(p.strompreis/100)} + ${elioReU(pv)} × ${elioReU(p.verguetung/100)}) = ${elioReU(kosten)} €`],
      ["Verbrenner = km × l/100 km ÷ 100 × €/l",`${elioReU(p.km)} × ${elioReU(p.benzin)} ÷ 100 × ${elioReU(p.benzinpreis)} = ${elioReU(verbr)} €`],
      [`Spannungsfall = ${drei?"√3":"2"} × I × L ÷ (κ × A), κ Kupfer = 56`,`${drei?elioReU(Math.sqrt(3)):"2"} × ${elioReU(I)} × ${elioReU(p.laenge)} ÷ (56 × ${elioReU(p.quer)}) = ${elioReU(du)} V = ${elioReU(duP)} %`],
      ["Hausanschluss = √3 × 400 V × Sicherung",`${elioReU(Math.sqrt(3)*400)} × ${elioReU(p.hak)} = ${elioReU(pha*1000)} W`],
      ["Reserve = Hausanschluss − gleichzeitige Last − Wallbox",`${elioReU(pha)} − ${elioReU(p.last)} − ${elioReU(P)} = ${elioReU(reserve)} kW`]];
    const hin=[`${drei?"Dreiphasig":"Einphasig"}, Leitungsschutz ${ls} A. Fehlerstromschutz Typ A mit DC-Fehlerstromerkennung (6 mA) oder Typ B – sinngemäß nach VDE 0100-722, bitte am Gerät prüfen.`,
      P>12?"Über 12 kVA: Die Wallbox braucht vorher die Zustimmung des Netzbetreibers.":"Bis 12 kVA: Die Wallbox muss beim Netzbetreiber angemeldet werden.",
      P>4.2?"Über 4,2 kW gilt sie als steuerbare Verbrauchseinrichtung (§ 14a EnWG): Netzbetreiber darf drosseln, dafür reduzierte Netzentgelte möglich.":"",
      p.quer<faust?`Achtung: ${elioReU(p.quer)} mm² ist für ${elioReR(I,1)} A wahrscheinlich zu klein (Faustwert ${elioZahlText(faust)} mm²) – Strombelastbarkeit nach Verlegeart und Häufung prüfen.`:`Querschnitt: Faustwert ${elioZahlText(faust)} mm² für ${elioReR(I,1)} A – Strombelastbarkeit nach Verlegeart und Häufung trotzdem prüfen.`,
      duP>3?`Spannungsfall ${elioReR(duP,2)} % liegt über der üblichen Empfehlung von 3 % – größeren Querschnitt wählen.`:"",reserve<0?"Hausanschluss reicht bei gleichzeitiger Last nicht – Lastmanagement oder kleinere Ladeleistung vorsehen.":""].filter(Boolean);
    return {kpis:[["Strom je Phase",elioReR(I,1),"A",`Absicherung ${ls} A`],["Ladezeit",elioReR(zeit,1),"h",`${elioReU(p.von)} → ${elioReU(p.bis)} %`],["Strom pro Jahr",elioReR(jahr),"kWh",""],
        ["Kosten pro Jahr",elioReR(kosten),"€",`${elioReR(p.km?kosten/p.km*100:0,2)} € je 100 km`],["Ersparnis zum Verbrenner",elioReR(verbr-kosten),"€","pro Jahr"],["Spannungsfall",elioReR(duP,2),"%",duP>3?"über 3 %":"in Ordnung",duP>3],["Reserve Hausanschluss",elioReR(reserve,1),"kW",reserve<0?"reicht nicht":"",reserve<0]],
      charts:[{titel:"Kosten pro Jahr",typ:"quer",beschriftungen:["E-Auto","Verbrenner"],reihen:[{name:"€",werte:[Math.round(kosten),Math.round(verbr)]}],einheit:"€"},
        {titel:"Ladezeit je Ladeleistung",typ:"quer",beschriftungen:["3,7 kW","7,4 kW","11 kW","22 kW"],reihen:[{name:"h",werte:[3.7,7.4,11,22].map(x=>Math.round(energieLad/(x*(1-p.verlust/100))*10)/10)}],einheit:"h"}],
      weg,hinweise:hin}; }
  function elioReRechne(k){ const R=ELIO_RECHNER[k.rechner]; if(!R) return null; const {w}=elioReWerte(k); return k.rechner==="pv"?elioRePV(w):elioReWB(w); }
  /* ---------- Karte ---------- */
  function elioReErgebnisHTML(k){ const E=elioReRechne(k); if(!E) return "";
    return `<div class="elio-rzkp">${E.kpis.map(x=>`<div class="elio-rzk${x[4]?" warn":""}"><small>${esc0(x[0])}</small><b>${esc0(x[1])}<i>${esc0(x[2])}</i></b>${x[3]?`<em>${esc0(x[3])}</em>`:""}</div>`).join("")}</div>`+
      `<div class="elio-rzch">${E.charts.map((c,i)=>`<div class="elio-rzc${c.breit?" breit":""}"><div class="elio-rzt">${esc0(c.titel)}</div><div class="elio-dchart" data-rk="${esc0(k.id)}" data-ri="${i}"></div></div>`).join("")}</div>`+
      `<ul class="elio-rzhin">${E.hinweise.map(h=>`<li>${esc0(h)}</li>`).join("")}</ul>`+
      `<details class="elio-rzweg" data-p=""><summary>Rechenweg (ungerundet)</summary>${E.weg.map(w=>`<div><span>${esc0(w[0])}</span><b>${esc0(w[1])}</b></div>`).join("")}</details>`; }
  function elioReKarteHTML(r,k,sel){ const R=ELIO_RECHNER[k.rechner]; if(!R) return ""; const {w,aus}=elioReWerte(k); let g="", h="";
    R.felder.forEach(f=>{ if(f[0]!==g){ if(g) h+=`</div>`; g=f[0]; h+=`<div class="elio-rzg"><div class="elio-rzgt">${esc0(g)}</div>`; }
      const v=(k.werte||{})[f[1]], tab=aus[f[1]];
      if(f[5]) h+=`<div class="elio-rzi"><span>${esc0(f[2])}${f[3]?` <small>${esc0(f[3])}</small>`:""}</span><div class="elio-rzwahl" data-p="">${f[5].map(o=>`<button class="${w[f[1]]===o[0]?"akt":""}" data-p="dtrewahl" data-v="${esc0(k.id+"|"+f[1]+"|"+o[0])}"${tab?" disabled":""}>${esc0(o[1])}</button>`).join("")}</div></div>`;
      else h+=`<label class="elio-rzi" data-p=""><span>${esc0(f[2])}</span><input type="text" inputmode="decimal" autocomplete="off" data-rk="${esc0(k.id)}" data-rf="${esc0(f[1])}" value="${esc0(tab?elioZahlText(w[f[1]]):v==null||v===""?"":elioZahlText(+v))}" placeholder="${esc0(f[4]===""?"auto":elioZahlText(f[4]))}"${tab?` disabled title="aus Tabelle „${esc0(tab)}“"`:""}><em>${esc0(f[3])}</em></label>`; });
    h+=`</div>`;
    return `<div class="elio-dq elio-dqre breit${sel}" data-p="dtsel" data-v="${esc0(k.id)}"><div class="elio-dqk">${elioDtTitel(k,R.name)}<span class="elio-rzbadge">${esc0(R.kurz)}</span></div>
      <div class="elio-rzw"><div class="elio-rzf">${h}<p class="elio-dthin">${esc0(ELIO_RE_STAND)} – leere Felder nutzen den grauen Standardwert.</p></div><div class="elio-rzr" id="elio-rzr-${esc0(k.id)}">${elioReErgebnisHTML(k)}</div></div>
      <div class="elio-dqf">${elioDtQuelleHTML(k,false)||`<span class="elio-dqq">${sv(I_DTQ)}<span>Eingaben in dieser Karte</span></span>`}</div></div>`; }
  /* Eingabe tippen: nur das Ergebnis neu, Fokus bleibt im Feld */
  function elioReEingabe(r,t){ const D=elioDtNorm(r.inhalt), k=D.karten.find(x=>x.id===t.dataset.rk); if(!k) return; const v=t.value.trim();
    k.werte=Object.assign({},k.werte); if(v==="") delete k.werte[t.dataset.rf]; else { const z=elioDtZahl(v); if(z==null) return; k.werte[t.dataset.rf]=z; }
    r.inhalt=D; const el=document.getElementById("elio-rzr-"+k.id); if(el){ el.innerHTML=elioReErgebnisHTML(k); elioDtZeichnen(r); }
    clearTimeout(ELIO._reT); ELIO._reT=setTimeout(()=>{ const x=elioAusGet(r.id); if(x) elioAusSpeichern(x); },500); }
  /* Rechner-Werte als Tabelle (zum Bearbeiten oder für Excel); die Karte holt die Werte danach live von dort */
  function elioReZuTabelle(r,k){ const R=ELIO_RECHNER[k.rechner], {w}=elioReWerte(k);
    const t=elioAusNeu("tabelle",(k.titel||R.name)+" – Werte",{zeilen:[["Name","Wert","Einheit"],...R.felder.map(f=>[f[2],w[f[1]]===""?"":elioZahlText(w[f[1]]),f[3]])]},false);
    return t; }
  function elioReNorm(a,k){ k.rechner=ELIO_RECHNER[a.rechner]?a.rechner:"pv"; const R=ELIO_RECHNER[k.rechner], w={}; k.breit=true;
    R.felder.forEach(f=>{ const v=(a.werte||{})[f[1]]; if(v!=null&&v!==""){ const z=elioDtZahl(v); if(z!=null) w[f[1]]=z; } }); k.werte=w; return k; }
  const elioReKurz=k=>{ const E=elioReRechne(k), {w}=elioReWerte(k); return E?{eingaben:w,ergebnis:E.kpis.map(x=>`${x[0]}: ${x[1]} ${x[2]}${x[3]?` (${x[3]})`:""}`),hinweise:E.hinweise}:{}; };
  const elioReCsv=k=>{ const E=elioReRechne(k), {w}=elioReWerte(k), R=ELIO_RECHNER[k.rechner]; if(!E) return [];
    return [[k.titel||R.name],["Eingabe","Wert","Einheit"],...R.felder.map(f=>[f[2],w[f[1]]===""?"automatisch":String(w[f[1]]).replace(".",","),f[3]]),[],["Ergebnis","Wert","Einheit","Hinweis"],...E.kpis.map(x=>[x[0],x[1],x[2],x[3]||""]),[],["Rechenweg"],...E.weg]; };
