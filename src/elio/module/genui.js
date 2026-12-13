  /* ===== GenUI: interaktive Ansichten im Chat (Max 13.12.2026, Entwicklungspaket „Elio GenUI“) =====
     Elio beschreibt eine Oberfläche deklarativ als JSON in einem Block ```elio-ui – nie als Code. Die App prüft die Beschreibung
     (Aufbau, Grenzen, Bezüge), zeichnet sie nur aus registrierten Bausteinen und hält den Zustand je Block lokal (gespeichert mit dem Chat).
     Ungültige Beschreibung → sichtbarer Hinweis statt Oberfläche, der übrige Text bleibt. Fachwerte rechnen nur registrierte Funktionen.
     Serveraktionen gibt es (noch) nicht – solche Knöpfe sind sichtbar gesperrt. Doku: docs/elio-genui.md */
  const GU_KEY=/^(?!__proto__$|constructor$|prototype$)[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
  const GU_MAX={knoten:100,tiefe:12,state:64,derived:20,zeilen:100,bytes:131072,teile:8,args:20,werte:64};
  /* Registrierte Fachfunktionen (versioniert, ohne Nebenwirkungen). args: Name → Typ (n Zahl, s Text, b ja/nein, a Zahlenliste nur als
     fester Wert; „?“ = optional). out: Namen der Ergebnisse – dann wählt derived mit "output" eines aus. Ungültig → null („nicht berechenbar“).
     Lehrmodelle mit den genannten Annahmen – keine normative Bemessung, keine Freigabe. */
  const guP=(...x)=>x.every(v=>typeof v==="number"&&isFinite(v)&&v>0);
  const GU_FN={
    "electrical.threePhaseCurrent.v1":{args:{powerKw:"n",voltageV:"n",powerFactor:"n"},
      f:a=>(guP(a.voltageV,a.powerFactor)&&a.powerFactor<=1&&a.powerKw>=0)?a.powerKw*1000/(Math.sqrt(3)*a.voltageV*a.powerFactor):null},
    "electrical.singlePhaseCurrent.v1":{args:{powerKw:"n",voltageV:"n",powerFactor:"n"},
      f:a=>(guP(a.voltageV,a.powerFactor)&&a.powerFactor<=1&&a.powerKw>=0)?a.powerKw*1000/(a.voltageV*a.powerFactor):null},
    /* Spannungsfall in % ohne Blindanteil der Leitung: 1~ ΔU = 2·l·I·cosφ/(κ·A), 3~ ΔU = √3·l·I·cosφ/(κ·A) */
    "electrical.voltageDropPercent.v1":{args:{powerKw:"n",voltageV:"n",powerFactor:"n",lengthM:"n",crossSectionMm2:"n",phases:"n",conductivity:"n"},
      f:a=>{ if(!(guP(a.voltageV,a.powerFactor,a.crossSectionMm2,a.conductivity)&&a.powerFactor<=1&&a.powerKw>=0&&a.lengthM>=0)||(a.phases!==1&&a.phases!==3)) return null;
        const I=a.phases===3?a.powerKw*1000/(Math.sqrt(3)*a.voltageV*a.powerFactor):a.powerKw*1000/(a.voltageV*a.powerFactor);
        const dU=(a.phases===3?Math.sqrt(3):2)*a.lengthM*I*a.powerFactor/(a.conductivity*a.crossSectionMm2); return dU/a.voltageV*100; }},
    /* Einphasig, rein ohmsch, Kupfer ρ = 0,0175 Ω·mm²/m (≈ 20 °C): R = 2·ρ·l/A. Last unter 0 V → keine Lastspannung (Modellgrenze) */
    "electrical.voltageDrop.v1":{args:{lengthM:"n",crossSectionMm2:"n",currentA:"n",voltageV:"n"},out:["resistance","drop","percent","end","loss"],
      f:a=>{ if(!guP(a.crossSectionMm2,a.voltageV)||!(a.lengthM>=0)||!(a.currentA>=0)) return null; const R=2*0.0175*a.lengthM/a.crossSectionMm2, d=a.currentA*R, e=a.voltageV-d;
        return {resistance:R,drop:d,percent:100*d/a.voltageV,end:e>=0?e:null,loss:a.currentA*a.currentA*R}; }},
    "electrical.ohm.v1":{args:{voltageV:"n",resistanceOhm:"n"},out:["current","power"],
      f:a=>guP(a.resistanceOhm)&&a.voltageV>=0?{current:a.voltageV/a.resistanceOhm,power:a.voltageV*a.voltageV/a.resistanceOhm}:null},
    "electrical.powerTriangle.v1":{args:{voltageV:"n",currentA:"n",powerFactor:"n"},out:["apparent","active","reactive","angle"],
      f:a=>{ if(!(a.voltageV>=0&&a.currentA>=0&&a.powerFactor>=0&&a.powerFactor<=1)) return null; const S=a.voltageV*a.currentA, P=S*a.powerFactor;
        return {apparent:S,active:P,reactive:Math.sqrt(Math.max(0,S*S-P*P)),angle:Math.acos(a.powerFactor)*180/Math.PI}; }},
    "electrical.motor.v1":{args:{outputKw:"n",efficiency:"n",powerFactor:"n",voltageV:"n"},out:["input","current"],
      f:a=>guP(a.efficiency,a.powerFactor,a.voltageV)&&a.efficiency<=1&&a.powerFactor<=1&&a.outputKw>=0?{input:a.outputKw/a.efficiency,current:a.outputKw*1000/(a.efficiency*Math.sqrt(3)*a.voltageV*a.powerFactor)}:null},
    "electrical.resistors.v1":{args:{mode:"s",r1:"n",r2:"n",voltageV:"n"},out:["totalR","totalI","u1","u2","i1","i2"],
      f:a=>{ if(!guP(a.r1,a.r2)||!(a.voltageV>=0)||(a.mode!=="Reihe"&&a.mode!=="Parallel")) return null; const reihe=a.mode==="Reihe", R=reihe?a.r1+a.r2:a.r1*a.r2/(a.r1+a.r2), I=a.voltageV/R;
        return {totalR:R,totalI:I,u1:reihe?I*a.r1:a.voltageV,u2:reihe?I*a.r2:a.voltageV,i1:reihe?I:a.voltageV/a.r1,i2:reihe?I:a.voltageV/a.r2}; }},
    /* R = ρ20·l/A·(1 + α·(T − 20 °C)); Kupfer ρ 0,0175 α 0,00393; Aluminium ρ 0,0282 α 0,00403 */
    "electrical.wireResistance.v1":{args:{material:"s",lengthM:"n",crossSectionMm2:"n",tempC:"n"},out:["resistance"],
      f:a=>{ const M={Kupfer:[0.0175,0.00393],Aluminium:[0.0282,0.00403]}[a.material]; if(!M||!guP(a.crossSectionMm2)||!(a.lengthM>=0)||!(a.tempC>-60&&a.tempC<250)) return null;
        return {resistance:M[0]*a.lengthM/a.crossSectionMm2*(1+M[1]*(a.tempC-20))}; }},
    "energy.heatPump.v1":{args:{heatKwh:"n",cop:"n",priceEurKwh:"n"},out:["energy","cost"],
      f:a=>guP(a.cop)&&a.heatKwh>=0&&a.priceEurKwh>=0?{energy:a.heatKwh/a.cop,cost:a.heatKwh/a.cop*a.priceEurKwh}:null},
    "energy.cost.v1":{args:{powerW:"n",hoursPerDay:"n",days:"n",priceEurKwh:"n"},out:["energy","cost"],
      f:a=>a.powerW>=0&&a.hoursPerDay>=0&&a.hoursPerDay<=24&&a.days>=0&&a.priceEurKwh>=0?{energy:a.powerW/1000*a.hoursPerDay*a.days,cost:a.powerW/1000*a.hoursPerDay*a.days*a.priceEurKwh}:null},
    "energy.battery.v1":{args:{capacityKwh:"n",usablePercent:"n",efficiency:"n",loadKw:"n"},out:["energy","runtime"],
      f:a=>guP(a.loadKw)&&a.capacityKwh>=0&&a.usablePercent>=0&&a.usablePercent<=100&&a.efficiency>0&&a.efficiency<=1?{energy:a.capacityKwh*a.usablePercent/100*a.efficiency,runtime:a.capacityKwh*a.usablePercent/100*a.efficiency/a.loadKw}:null},
    /* Hausbilanz: Netz = Last − PV − Batterie (Batterie > 0 entlädt). grid > 0 Bezug, < 0 Einspeisung */
    "energy.flow.v1":{args:{pvKw:"n",loadKw:"n",batteryKw:"n"},out:["grid","import","export"],
      f:a=>a.pvKw>=0&&a.loadKw>=0&&isFinite(a.batteryKw)?(g=>({grid:g,import:Math.max(0,g),export:Math.max(0,-g)}))(a.loadKw-a.pvKw-a.batteryKw):null},
    "lighting.illuminance.v1":{args:{count:"n",lumens:"n",areaM2:"n",utilization:"n",maintenance:"n"},out:["lux"],
      f:a=>guP(a.areaM2)&&a.count>=0&&a.lumens>=0&&a.utilization>0&&a.utilization<=1&&a.maintenance>0&&a.maintenance<=1?{lux:a.count*a.lumens*a.utilization*a.maintenance/a.areaM2}:null},
    "lighting.grid.v1":{args:{widthM:"n",lengthM:"n",cols:"n",rows:"n"},out:["count","spacingX","spacingY"],
      f:a=>guP(a.widthM,a.lengthM,a.cols,a.rows)?{count:Math.round(a.cols)*Math.round(a.rows),spacingX:a.widthM/a.cols,spacingY:a.lengthM/a.rows}:null},
    /* Ströme je Außenleiter bei 230 V, ohmsche Last: I = P / 230 V. Verbraucher 1–8 als Leistung (W) und Außenleiter (L1/L2/L3) */
    "electrical.phaseBalance.v1":{args:{w1:"n",ph1:"s",w2:"n?",ph2:"s?",w3:"n?",ph3:"s?",w4:"n?",ph4:"s?",w5:"n?",ph5:"s?",w6:"n?",ph6:"s?",w7:"n?",ph7:"s?",w8:"n?",ph8:"s?"},out:["L1","L2","L3","diff"],
      f:a=>{ const S={L1:0,L2:0,L3:0}; for(let i=1;i<=8;i++){ const w=a["w"+i], ph=a["ph"+i]; if(w===undefined) continue; if(!(w>=0)||!(ph in S)) return null; S[ph]+=w/230; }
        const v=[S.L1,S.L2,S.L3]; return Object.assign(S,{diff:Math.max(...v)-Math.min(...v)}); }},
    /* Auswahl je nach ja/nein (z. B. „Licht aus“ → 0 %, sonst Helligkeit) */
    "logic.select.v1":{args:{condition:"b",ifTrue:"n",ifFalse:"n"},f:a=>a.condition?a.ifTrue:a.ifFalse},
    "logic.twoWay.v1":{args:{a:"s",b:"s"},out:["on"],f:a=>({on:a.a===a.b})},
    /* Präsenzmelder (vereinfacht): an, wenn zu dunkel UND (Präsenz ODER Nachlauf noch nicht abgelaufen) */
    "automation.presence.v1":{args:{occupied:"b",lux:"n",threshold:"n",delayMin:"n",elapsedMin:"n"},out:["on","level","remaining"],
      f:a=>{ const dunkel=a.lux<a.threshold, an=dunkel&&(a.occupied||a.elapsedMin<a.delayMin); return {on:an,level:an?100:0,remaining:a.occupied?a.delayMin:Math.max(0,a.delayMin-a.elapsedMin)}; }},
    /* Tagesprofil: Grundlast je Stunde (24 Werte, kW) + Zusatzlast ab Startstunde für Dauer h */
    "energy.loadProfile.v1":{args:{base:"a",extraOn:"b",extraKw:"n",startHour:"n",durationH:"n"},out:["values","energy","peak","extraEnergy"],
      f:a=>{ if(a.base.length!==24||!(a.extraKw>=0)) return null; const v=a.base.map((x,i)=>x+(a.extraOn&&i>=a.startHour&&i<a.startHour+a.durationH?a.extraKw:0));
        return {values:v,energy:v.reduce((s,x)=>s+x,0),peak:Math.max(...v),extraEnergy:a.extraOn?a.extraKw*Math.max(0,Math.min(a.durationH,24-a.startHour)):0}; }}
  };
  /* Registrierte Bausteine: Felder je Typ [Art, Pflicht]. Card/Row/Column haben Kinder. Tabs, Toggle, Lamp = Irrgang-Erweiterung zu 1.0 */
  const GU_TYP={
    Card:{p:{title:["txt",1]},k:1}, Row:{p:{},k:1}, Column:{p:{},k:1},
    Text:{p:{value:["bind",1]}},
    Metric:{p:{label:["txt",1],value:["bind",1],unit:["unit",1],decimals:["dez",1]}},
    NumberInput:{p:{label:["txt",1],stateKey:["key",1],min:["num",1],max:["num",1],step:["step",1],unit:["unit",1]}},
    Slider:{p:{label:["txt",1],stateKey:["key",1],min:["num",1],max:["num",1],step:["step",1],unit:["unit",1]}},
    Select:{p:{label:["txt",1],stateKey:["key",1],options:["opts",1]}},
    Tabs:{p:{label:["txt",1],stateKey:["key",1],options:["opts",1]}},
    Toggle:{p:{label:["txt",1],stateKey:["key",1]}},
    Lamp:{p:{label:["txt",1],stateKey:["key",1],brightness:["bind",0],temperature:["bind",0]}},
    /* Lichtszenen (Max 13.12.2026, Vorbild ChatGPT): Szenen-Chips, Spot-Kacheln mit Lichtringen, Liste mit Balken. editable → je Leuchte Regler */
    LightScenes:{p:{room:["txt",0],stateKey:["key",1],lights:["ls",1],scenes:["ls",1],editable:["bool",0],note:["txt",0]}},
    Button:{p:{label:["txt",1],action:["akt",1]}},
    Table:{p:{columns:["cols",1],rows:["rows",1],filter:["filt",0]}},
    Checklist:{p:{items:["items",1]}},
    /* Praxisbausteine (Max 13.12.2026, 30 Beispiele): Lichtvorschau, Schaltbilder, Balken, Tagesdiagramm, Schritte mit Schaubild,
       Materialliste mit Mengen, Entscheidungsbaum. Gezeichnet wird nur von der App (SVG aus festen Vorlagen), nie vom Modell. */
    LightPreview:{p:{groups:["groups",1]}},
    Schematic:{p:{kind:["skind",1],values:["svals",1]}},
    Bars:{p:{items:["bars",1]}},
    BarChart:{p:{label:["txt",0],values:["bind",1],base:["nums",0],unit:["unit",1]}},
    Steps:{p:{stateKey:["key",1],steps:["steps",1],graph:["graph",0]}},
    QuantityTable:{p:{items:["qitems",1],currency:["unit",0]}},
    DecisionTree:{p:{stateKey:["key",1],start:["key",1],tree:["tree",1]}}
  };
  const guObj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  const guSkalar=x=>x===null||typeof x==="string"||(typeof x==="number"&&isFinite(x))||typeof x==="boolean";
  const guGleich=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  /* ---- Prüfung: Aufbau + Grenzen + Bezüge. Liefert {ok, teile:[{text}|{spec}], fehler:[…]} ---- */
  function guPruefen(roh){ const F=[]; let o;
    if(typeof roh==="string"){ if(roh.length>GU_MAX.bytes) return {ok:false,fehler:["Beschreibung zu groß (über 128 KiB)"]}; try{ o=JSON.parse(roh); }catch(e){ return {ok:false,fehler:["Kein gültiges JSON"]}; } } else o=roh;
    if(!guObj(o)) return {ok:false,fehler:["Beschreibung ist kein Objekt"]};
    let teile;
    if("parts" in o||"schemaVersion" in o){   /* ganze Nachricht nach Schema 1.0 */
      if(o.schemaVersion!=="1.0") F.push("schemaVersion muss „1.0“ sein");
      if(!GU_KEY.test(String(o.messageId||""))) F.push("messageId fehlt oder ist ungültig");
      Object.keys(o).forEach(k=>{ if(!["schemaVersion","messageId","parts"].includes(k)) F.push("Unbekanntes Feld „"+k+"“"); });
      if(!Array.isArray(o.parts)||!o.parts.length||o.parts.length>GU_MAX.teile) return {ok:false,fehler:F.concat("parts: 1 bis 8 Teile")};
      teile=o.parts;
    } else teile=[Object.assign({type:"ui",id:"ui-"+String(o.blockId||"block")},o)];   /* Kurzform: ein UI-Teil */
    const ids=new Set(), bloecke=new Set(), aus=[];
    teile.forEach((t,ti)=>{ const w="Teil "+(ti+1)+": ";
      if(!guObj(t)){ F.push(w+"kein Objekt"); return; }
      if(!GU_KEY.test(String(t.id||""))) F.push(w+"id fehlt oder ist ungültig"); else if(ids.has(t.id)) F.push(w+"id doppelt"); else ids.add(t.id);
      if(t.type==="text"){ Object.keys(t).forEach(k=>{ if(!["type","id","text"].includes(k)) F.push(w+"unbekanntes Feld „"+k+"“"); });
        if(typeof t.text!=="string"||t.text.length>24000) F.push(w+"text fehlt oder ist zu lang"); else aus.push({text:t.text}); return; }
      if(t.type!=="ui"){ F.push(w+"unbekannter Typ"); return; }
      const f=[]; const s=guPruefUI(t,f); f.forEach(x=>F.push(w+x));
      if(s){ if(bloecke.has(s.blockId)) F.push(w+"blockId doppelt"); bloecke.add(s.blockId); aus.push({spec:s}); } });
    return F.length?{ok:false,fehler:F}:{ok:true,teile:aus}; }
  function guPruefUI(t,F){
    Object.keys(t).forEach(k=>{ if(!["type","id","blockId","initialState","derived","root"].includes(k)) F.push("unbekanntes Feld „"+k+"“"); });
    if(!GU_KEY.test(String(t.blockId||""))) F.push("blockId fehlt oder ist ungültig");
    const st=t.initialState, dv=t.derived===undefined?{}:t.derived;
    if(!guObj(st)){ F.push("initialState fehlt"); return null; }
    const sk=Object.keys(st); if(sk.length>GU_MAX.state) F.push("zu viele Zustandswerte (höchstens 64)");
    sk.forEach(k=>{ if(!GU_KEY.test(k)) F.push("ungültiger Zustandsname „"+k+"“"); else if(!guSkalar(st[k])) F.push("Zustand „"+k+"“ ist kein einfacher Wert"); });
    if(!guObj(dv)){ F.push("derived ist kein Objekt"); return null; }
    const dk=Object.keys(dv); if(dk.length>GU_MAX.derived) F.push("zu viele abgeleitete Werte (höchstens 20)");
    dk.forEach(k=>{ const d=dv[k]; if(!GU_KEY.test(k)){ F.push("ungültiger Name „"+k+"“"); return; }
      if(!guObj(d)||Object.keys(d).some(x=>x!=="function"&&x!=="args"&&x!=="output")){ F.push("derived „"+k+"“: nur function, args, output"); return; }
      const fn=GU_FN[d.function]; if(!fn){ F.push("Funktion „"+String(d.function)+"“ ist nicht registriert"); return; }
      if(fn.out){ if(!fn.out.includes(d.output)) F.push("derived „"+k+"“: output muss eins von "+fn.out.join(", ")+" sein"); } else if(d.output!==undefined) F.push("derived „"+k+"“: diese Funktion hat kein output");
      if(!guObj(d.args)||Object.keys(d.args).length>GU_MAX.args){ F.push("derived „"+k+"“: args fehlt"); return; }
      const TY={n:"number",s:"string",b:"boolean"};
      Object.entries(fn.args).forEach(([a,ty])=>{ if(!ty.endsWith("?")&&!(a in d.args)) F.push("derived „"+k+"“: Argument „"+a+"“ fehlt"); });
      Object.entries(d.args).forEach(([a,v])=>{ const ty=fn.args[a]; if(!ty){ F.push("derived „"+k+"“: unbekanntes Argument „"+a+"“"); return; } const t0=ty.replace("?","");
        if(t0==="a"){ if(!Array.isArray(v)||!v.length||v.length>48||v.some(x=>typeof x!=="number"||!isFinite(x))) F.push("derived „"+k+"“: „"+a+"“ muss eine Zahlenliste sein"); return; }
        if(guObj(v)){ if(Object.keys(v).length!==1||!("state" in v)) F.push("derived „"+k+"“: Argument nur als Wert oder {state}"); else if(!(v.state in st)) F.push("derived „"+k+"“: Zustand „"+v.state+"“ fehlt"); else if(typeof st[v.state]!==TY[t0]) F.push("derived „"+k+"“: „"+v.state+"“ hat den falschen Typ"); }
        else if(typeof v!==TY[t0]||(t0==="n"&&!isFinite(v))) F.push("derived „"+k+"“: Argument „"+a+"“ hat den falschen Typ"); }); });
    /* Bausteinbaum */
    const ids=new Set(), grenzen={}, optionen={}, typen={}, intern={}, pfade={}; let n=0;
    const bind=(b,wo)=>{ if(guSkalar(b)) return; if(!guObj(b)||Object.keys(b).length!==1) return F.push(wo+": ungültige Bindung");
      if("state" in b){ if(!(b.state in st)) F.push(wo+": Zustand „"+b.state+"“ gibt es nicht"); } else if("derived" in b){ if(!(b.derived in dv)) F.push(wo+": abgeleiteter Wert „"+b.derived+"“ gibt es nicht"); } else F.push(wo+": ungültige Bindung"); };
    const zust=(k,art,wo)=>{ if(!GU_KEY.test(String(k||""))||!(k in st)) return F.push(wo+": stateKey „"+k+"“ gibt es nicht"); if(art&&typeof st[k]!==art) F.push(wo+": „"+k+"“ muss "+(art==="number"?"eine Zahl":art==="string"?"ein Text":"ja/nein")+" sein"); typen[k]=art||typen[k]; };
    const knoten=(x,tiefe)=>{ if(++n>GU_MAX.knoten){ if(n===GU_MAX.knoten+1) F.push("zu viele Bausteine (höchstens 100)"); return; }
      if(tiefe>GU_MAX.tiefe) return F.push("zu tief verschachtelt (höchstens 12 Ebenen)");
      if(!guObj(x)) return F.push("Baustein ist kein Objekt");
      const T=GU_TYP[x.type], wo=(x.type||"?")+" „"+(x.id||"?")+"“";
      if(!T) return F.push("Baustein „"+String(x.type)+"“ ist nicht registriert");
      if(!GU_KEY.test(String(x.id||""))) F.push(wo+": id fehlt oder ist ungültig"); else if(ids.has(x.id)) F.push(wo+": id doppelt"); else ids.add(x.id);
      Object.keys(x).forEach(k=>{ if(!["id","type","props",...(T.k?["children"]:[])].includes(k)) F.push(wo+": unbekanntes Feld „"+k+"“"); });
      const p=x.props; if(!guObj(p)) return F.push(wo+": props fehlt");
      Object.keys(p).forEach(k=>{ if(!T.p[k]) F.push(wo+": unbekannte Eigenschaft „"+k+"“"); });
      Object.entries(T.p).forEach(([k,[art,pfl]])=>{ const v=p[k], w=wo+" "+k; if(v===undefined){ if(pfl) F.push(w+" fehlt"); return; }
        if(art==="txt"){ if(typeof v!=="string"||!v.length||v.length>200) F.push(w+": Text 1–200 Zeichen"); }
        else if(art==="unit"){ if(typeof v!=="string"||v.length>4000) F.push(w+": Text"); }
        else if(art==="dez"){ if(!Number.isInteger(v)||v<0||v>6) F.push(w+": 0 bis 6"); }
        else if(art==="num"){ if(typeof v!=="number"||!isFinite(v)) F.push(w+": Zahl"); }
        else if(art==="step"){ if(typeof v!=="number"||!(v>0)) F.push(w+": Zahl größer 0"); }
        else if(art==="key"){ if(!GU_KEY.test(String(v))) F.push(w+": ungültiger Name"); }
        else if(art==="bind") bind(v,w);
        else if(art==="opts"){ if(!Array.isArray(v)||!v.length||v.length>50) F.push(w+": 1 bis 50 Einträge");
          else v.forEach(o=>{ if(!guObj(o)||typeof o.label!=="string"||!o.label.length||o.label.length>200||!("value" in o)||!guSkalar(o.value)||Object.keys(o).length!==2) F.push(w+": Eintrag braucht label und value"); }); }
        else if(art==="cols"){ if(!Array.isArray(v)||!v.length||v.length>20) F.push(w+": 1 bis 20 Spalten");
          else v.forEach(c=>{ if(!guObj(c)||!GU_KEY.test(String(c.key||""))||typeof c.label!=="string"||!c.label.length||Object.keys(c).length!==2) F.push(w+": Spalte braucht key und label"); }); }
        else if(art==="rows"){ if(!Array.isArray(v)||v.length>GU_MAX.zeilen) F.push(w+": höchstens 100 Zeilen");
          else v.forEach(r=>{ if(!guObj(r)||Object.keys(r).length>20||Object.entries(r).some(([a,b])=>!GU_KEY.test(a)||!guSkalar(b))) F.push(w+": ungültige Zeile"); }); }
        else if(art==="items"){ if(!Array.isArray(v)||!v.length||v.length>50) F.push(w+": 1 bis 50 Punkte");
          else v.forEach(it=>{ if(!guObj(it)||typeof it.label!=="string"||!it.label.length||Object.keys(it).length!==2) F.push(w+": Punkt braucht label und stateKey"); else zust(it.stateKey,"boolean",w); }); }
        else if(art==="bool"){ if(typeof v!=="boolean") F.push(w+": true oder false"); }
        else if(art==="nums"){ if(!Array.isArray(v)||!v.length||v.length>48||v.some(x=>typeof x!=="number"||!isFinite(x))) F.push(w+": Zahlenliste (1–48)"); }
        else if(art==="akt") guPruefAkt(v,w,st,dv,F,bind); });
      /* Bezüge der Eingaben + Grenzen für spätere Änderungen */
      if(x.type==="Slider"||x.type==="NumberInput"){ zust(p.stateKey,"number",wo);
        if(typeof p.min==="number"&&typeof p.max==="number"){ if(!(p.min<p.max)) F.push(wo+": min muss kleiner als max sein");
          const g=grenzen[p.stateKey]=grenzen[p.stateKey]||{min:-Infinity,max:Infinity}; g.min=Math.max(g.min,p.min); g.max=Math.min(g.max,p.max); } }
      if(x.type==="Select"||x.type==="Tabs"){ zust(p.stateKey,null,wo); if(Array.isArray(p.options)){ const L=p.options.map(o=>o&&o.value);
        optionen[p.stateKey]=optionen[p.stateKey]?optionen[p.stateKey].filter(v=>L.some(w=>guGleich(v,w))):L; } }
      if(x.type==="Toggle"||x.type==="Lamp") zust(p.stateKey,"boolean",wo);
      if(x.type==="LightScenes") guPruefLS(x,wo,st,F,zust,grenzen,optionen,intern);
      if(GU_PRUEF[x.type]) GU_PRUEF[x.type](x,wo,{st,dv,F,zust,bind,grenzen,optionen,intern,pfade});
      if(T.k){ if(!Array.isArray(x.children)||!x.children.length||x.children.length>100) F.push(wo+": children 1 bis 100"); else x.children.forEach(c=>knoten(c,tiefe+1)); } };
    knoten(t.root,1);
    /* Werte je Szene und Leuchte (LightScenes) sind eigene Zustandswerte – geprüft, gespeichert und begrenzt wie alle anderen */
    const spec={blockId:t.blockId,initialState:Object.assign({},st,intern),derived:dv,root:t.root,grenzen,optionen,pfade};
    /* Anfangszustand muss selbst gültig sein */
    if(!F.length){ const e=guWertFehler(spec,st); if(e) F.push("initialState: "+e); }
    /* setState-Werte prüfen (nach dem Baum, weil erst dann die Grenzen bekannt sind) */
    if(!F.length){ const geh=y=>{ if(!guObj(y)) return; const a=y.props&&y.props.action; if(y.type==="Button"&&a&&a.type==="setState"){ const e=guWertFehler(spec,Object.assign({},st,a.values),a.values); if(e) F.push("Button „"+y.id+"“: "+e); } (y.children||[]).forEach(geh); }; geh(t.root); }
    return F.length?null:spec; }
  const guLSKey=(nid,sid,lid,w)=>nid+"."+sid+"."+lid+"."+w;
  function guPruefLS(x,wo,st,F,zust,grenzen,optionen,intern){ const p=x.props;
    zust(p.stateKey,"string",wo);
    const L=p.lights, S=p.scenes;
    if(!Array.isArray(L)||!L.length||L.length>12) return F.push(wo+": lights 1 bis 12");
    if(!Array.isArray(S)||!S.length||S.length>6) return F.push(wo+": scenes 1 bis 6");
    const lids=new Set(); L.forEach(l=>{ if(!guObj(l)||!GU_KEY.test(String(l.id||""))||typeof l.name!=="string"||!l.name.length||l.name.length>80||(l.short!==undefined&&(typeof l.short!=="string"||!l.short.length||l.short.length>12))||Object.keys(l).some(k=>!["id","name","short"].includes(k))) F.push(wo+": Leuchte braucht id, name (short optional)"); else if(lids.has(l.id)) F.push(wo+": Leuchte „"+l.id+"“ doppelt"); else lids.add(l.id); });
    const sids=new Set(); S.forEach(s=>{ if(!guObj(s)||!GU_KEY.test(String(s.id||""))||typeof s.label!=="string"||!s.label.length||s.label.length>40||!guObj(s.lights)||Object.keys(s).some(k=>!["id","label","lights"].includes(k))) return F.push(wo+": Szene braucht id, label, lights");
      if(sids.has(s.id)) return F.push(wo+": Szene „"+s.id+"“ doppelt"); sids.add(s.id);
      Object.entries(s.lights).forEach(([lid,v])=>{ if(!lids.has(lid)) F.push(wo+": Szene „"+s.id+"“ nennt unbekannte Leuchte „"+lid+"“");
        else if(!guObj(v)||Object.keys(v).some(k=>k!=="level"&&k!=="kelvin")||typeof v.level!=="number"||v.level<0||v.level>100||(v.kelvin!==undefined&&(typeof v.kelvin!=="number"||v.kelvin<2000||v.kelvin>6500))) F.push(wo+": Szene „"+s.id+"“, „"+lid+"“: level 0–100, kelvin 2000–6500"); });
      L.forEach(l=>{ if(!guObj(l)||!GU_KEY.test(String(l.id||""))) return; const v=s.lights[l.id]||{level:0}, kl=guLSKey(x.id,s.id,l.id,"l"), kk=guLSKey(x.id,s.id,l.id,"k");
        if(!GU_KEY.test(kl)) return F.push(wo+": Namen zu lang");
        intern[kl]=typeof v.level==="number"?v.level:0; intern[kk]=typeof v.kelvin==="number"?v.kelvin:3000; grenzen[kl]={min:0,max:100}; grenzen[kk]={min:2000,max:6500}; }); });
    if(S.length*L.length>48) F.push(wo+": höchstens 48 Kombinationen aus Szenen und Leuchten");
    optionen[p.stateKey]=[...sids]; }
  const guTxt=(v,max)=>typeof v==="string"&&v.length>0&&v.length<=(max||200);
  const guNurFelder=(o,L)=>guObj(o)&&Object.keys(o).every(k=>L.includes(k));
  /* Schaltbilder: Art → benötigte Werte */
  const GU_SCH={voltageDrop:["sourceV","endV","lengthM","dropV"],powerTriangle:["active","reactive","apparent","angle"],resistors:["mode","r1","r2","voltageV"],
    energyFlow:["pvKw","batteryKw","loadKw","gridKw"],twoWay:["a","b","on"],impulse:["on"],shutter:["position"],roomGrid:["widthM","lengthM","cols","rows"]};
  const GU_PRUEF={
    Table:(x,wo,{st,F,zust,optionen})=>{ const f=x.props.filter; if(f===undefined) return; const cols=(x.props.columns||[]).map(c=>c&&c.key);
      if(!guNurFelder(f,["column","stateKey"])||!cols.includes(f.column)) return F.push(wo+": filter braucht column (eine Spalte) und stateKey");
      zust(f.stateKey,"string",wo); optionen[f.stateKey]=["Alle",...new Set((x.props.rows||[]).map(r=>guFmt(r&&r[f.column])))]; },
    LightPreview:(x,wo,{F,bind})=>{ const G=x.props.groups; if(!Array.isArray(G)||!G.length||G.length>4) return F.push(wo+": groups 1 bis 4");
      G.forEach(g=>{ if(!guNurFelder(g,["label","count","level","kelvin"])||(g.label!==undefined&&!guTxt(g.label,40))||g.count===undefined||g.level===undefined||g.kelvin===undefined) return F.push(wo+": Gruppe braucht count, level, kelvin (label optional)");
        ["count","level","kelvin"].forEach(k=>bind(g[k],wo+" "+k)); }); },
    Schematic:(x,wo,{F,bind})=>{ const p=x.props, need=GU_SCH[p.kind]; if(!need) return F.push(wo+": kind muss eins von "+Object.keys(GU_SCH).join(", ")+" sein");
      if(!guObj(p.values)) return F.push(wo+": values fehlt"); need.forEach(k=>{ if(!(k in p.values)) F.push(wo+": Wert „"+k+"“ fehlt"); else bind(p.values[k],wo+" "+k); });
      Object.keys(p.values).forEach(k=>{ if(!need.includes(k)) F.push(wo+": unbekannter Wert „"+k+"“"); }); },
    Bars:(x,wo,{F,bind})=>{ const L=x.props.items; if(!Array.isArray(L)||!L.length||L.length>12) return F.push(wo+": items 1 bis 12");
      L.forEach(b=>{ if(!guNurFelder(b,["label","value","max","unit"])||!guTxt(b.label,80)||b.value===undefined||(b.unit!==undefined&&typeof b.unit!=="string")) return F.push(wo+": Balken braucht label und value"); bind(b.value,wo); if(b.max!==undefined) bind(b.max,wo); }); },
    BarChart:(x,wo,{F,dv})=>{ const v=x.props.values; if(Array.isArray(v)){ if(!v.length||v.length>48||v.some(z=>typeof z!=="number"||!isFinite(z))) F.push(wo+": values als Zahlenliste (1–48)"); }
      else if(!(guObj(v)&&"derived" in v)) F.push(wo+": values als Zahlenliste oder {derived}"); },
    Steps:(x,wo,{F,zust,optionen})=>{ const p=x.props, S=p.steps; zust(p.stateKey,"number",wo);
      if(!Array.isArray(S)||!S.length||S.length>10) return F.push(wo+": steps 1 bis 10");
      const nids=new Set(); if(p.graph!==undefined){ const g=p.graph; if(!guNurFelder(g,["nodes","edges"])||!Array.isArray(g.nodes)||!g.nodes.length||g.nodes.length>12||!Array.isArray(g.edges)||g.edges.length>20) return F.push(wo+": graph braucht nodes (1–12) und edges (bis 20)");
        g.nodes.forEach(nd=>{ if(!guNurFelder(nd,["id","label","x","y"])||!GU_KEY.test(String(nd.id||""))||!guTxt(nd.label,40)||!(nd.x>=0&&nd.x<=620)||!(nd.y>=0&&nd.y<=280)) F.push(wo+": Knoten braucht id, label, x 0–620, y 0–280"); else nids.add(nd.id); });
        g.edges.forEach(ed=>{ if(!guNurFelder(ed,["source","target","label"])||!nids.has(ed.source)||!nids.has(ed.target)||(ed.label!==undefined&&!guTxt(ed.label,40))) F.push(wo+": Kante braucht source und target (vorhandene Knoten)"); }); }
      S.forEach(s=>{ if(!guNurFelder(s,["title","description","metrics","active"])||!guTxt(s.title,60)||(s.description!==undefined&&!guTxt(s.description,400))) return F.push(wo+": Schritt braucht title (description, metrics, active optional)");
        if(s.metrics!==undefined&&(!guObj(s.metrics)||Object.keys(s.metrics).length>6||Object.entries(s.metrics).some(([k,v])=>!guTxt(k,40)||!(typeof v==="string"||typeof v==="number")))) F.push(wo+": metrics: bis 6 Einträge Name → Wert");
        if(s.active!==undefined&&(!Array.isArray(s.active)||s.active.some(a=>!nids.has(a)))) F.push(wo+": active nennt unbekannte Knoten"); });
      optionen[p.stateKey]=S.map((s,i)=>i); },
    QuantityTable:(x,wo,{F,grenzen,intern})=>{ const L=x.props.items; if(!Array.isArray(L)||!L.length||L.length>40) return F.push(wo+": items 1 bis 40");
      L.forEach((it,i)=>{ if(!guNurFelder(it,["name","price","quantity","unit"])||!guTxt(it.name,80)||!(typeof it.price==="number"&&it.price>=0&&it.price<1e6)||!(typeof it.quantity==="number"&&it.quantity>=0&&it.quantity<=100000)||(it.unit!==undefined&&!guTxt(it.unit,12))) return F.push(wo+": Position braucht name, price, quantity");
        const k=x.id+".q"+i; intern[k]=it.quantity; grenzen[k]={min:0,max:100000}; }); },
    DecisionTree:(x,wo,{F,zust,pfade})=>{ const p=x.props, T=p.tree; zust(p.stateKey,"string",wo);
      if(!guObj(T)||!Object.keys(T).length||Object.keys(T).length>30) return F.push(wo+": tree 1 bis 30 Knoten");
      if(!(p.start in T)) F.push(wo+": start fehlt im tree");
      Object.entries(T).forEach(([k,n])=>{ if(!GU_KEY.test(k)||k.includes(">")) return F.push(wo+": ungültiger Knotenname „"+k+"“");
        if(guNurFelder(n,["result"])&&guTxt(n.result,400)) return;
        if(!guNurFelder(n,["question","answers"])||!guTxt(n.question,300)||!Array.isArray(n.answers)||!n.answers.length||n.answers.length>5) return F.push(wo+": Knoten „"+k+"“ braucht question + answers (1–5) oder result");
        n.answers.forEach(a=>{ if(!guNurFelder(a,["label","target"])||!guTxt(a.label,60)||!(a.target in T)) F.push(wo+": Knoten „"+k+"“: Antwort braucht label und vorhandenes target"); }); });
      pfade[p.stateKey]={tree:T,start:p.start}; }
  };
  function guPruefAkt(a,w,st,dv,F,bind){ if(!guObj(a)) return F.push(w+": Aktion fehlt");
    if(a.type==="setState"){ if(Object.keys(a).some(k=>k!=="type"&&k!=="values")||!guObj(a.values)) return F.push(w+": setState braucht values");
      const k=Object.keys(a.values); if(k.length>GU_MAX.werte) F.push(w+": zu viele Werte");
      k.forEach(x=>{ if(!GU_KEY.test(x)||!(x in st)) F.push(w+": Zustand „"+x+"“ gibt es nicht"); else if(!guSkalar(a.values[x])) F.push(w+": „"+x+"“ ist kein einfacher Wert"); }); }
    else if(a.type==="copy"){ if(Object.keys(a).some(k=>k!=="type"&&k!=="values")||!guObj(a.values)) return F.push(w+": copy braucht values");
      Object.entries(a.values).forEach(([k,b])=>{ if(!GU_KEY.test(k)) F.push(w+": ungültiger Name „"+k+"“"); bind(b,w); }); }
    else if(a.type==="server"){ if(Object.keys(a).some(k=>!["type","handler","requiresConfirmation","input"].includes(k))||!GU_KEY.test(String(a.handler||""))||typeof a.requiresConfirmation!=="boolean"||!guObj(a.input)) return F.push(w+": server braucht handler, requiresConfirmation, input");
      Object.entries(a.input).forEach(([k,b])=>{ if(!GU_KEY.test(k)) F.push(w+": ungültiger Name „"+k+"“"); bind(b,w); }); }
    else if(a.type==="update"){ if(!guNurFelder(a,["type","set","toggle","add"])) return F.push(w+": update kennt nur set, toggle, add");
      if(a.set!==undefined&&(!guObj(a.set)||Object.entries(a.set).some(([k,v])=>!(k in st)||!guSkalar(v)))) F.push(w+": set nur mit vorhandenen Namen");
      if(a.toggle!==undefined&&(!Array.isArray(a.toggle)||a.toggle.some(k=>typeof st[k]!=="boolean"))) F.push(w+": toggle nur für ja/nein-Werte");
      if(a.add!==undefined&&(!guObj(a.add)||Object.entries(a.add).some(([k,v])=>typeof st[k]!=="number"||typeof v!=="number"||!isFinite(v)))) F.push(w+": add nur für Zahlen"); }
    else F.push(w+": Aktion „"+String(a.type)+"“ ist nicht registriert"); }
  /* Ein Zustand (ganz oder die geänderten Werte „nur“) gegen Typ, Grenzen und Auswahl prüfen → Fehlertext oder "" */
  function guWertFehler(spec,neu,nur){ const st=spec.initialState;
    for(const k of Object.keys(nur||neu)){ if(!Object.prototype.hasOwnProperty.call(st,k)) return "„"+k+"“ ist nicht vorgesehen";
      const v=neu[k], a=st[k]; if(!guSkalar(v)) return "„"+k+"“ ist kein einfacher Wert";
      if(a!==null&&v!==null&&typeof v!==typeof a) return "„"+k+"“ hat den falschen Typ";
      const g=spec.grenzen[k]; if(g&&typeof v==="number"&&(v<g.min-1e-9||v>g.max+1e-9)) return "„"+k+"“ = "+guZahl(v)+" liegt außerhalb "+guZahl(g.min)+" – "+guZahl(g.max);
      const o=spec.optionen[k]; if(o&&!o.some(w=>guGleich(w,v))) return "„"+k+"“ ist keine der Auswahlmöglichkeiten";
      const pf=spec.pfade&&spec.pfade[k]; if(pf){ const S=String(v).split(">"); if(S[0]!==pf.start||S.some((s,i)=>!(s in pf.tree)||(i>0&&!(pf.tree[S[i-1]].answers||[]).some(a=>a.target===s)))) return "„"+k+"“ ist kein gültiger Weg"; } }
    return ""; }
  function guAbgeleitet(spec,st){ const D={}, C={}; Object.entries(spec.derived).forEach(([k,d])=>{ const fn=GU_FN[d.function], A={};
      Object.entries(d.args).forEach(([a,v])=>{ A[a]=guObj(v)?st[v.state]:v; });
      const ck=d.function+JSON.stringify(A); let r; if(ck in C) r=C[ck]; else { try{ r=fn.f(A); }catch(e){ r=null; } C[ck]=r; }
      if(fn.out) r=r&&guObj(r)?r[d.output]:null;
      D[k]=(typeof r==="number"&&isFinite(r))||typeof r==="boolean"||typeof r==="string"||(Array.isArray(r)&&r.every(x=>typeof x==="number"&&isFinite(x)))?r:null; }); return D; }
  /* ---- Darstellung ---- */
  /* vierstellige Zahlen ohne Tausenderpunkt (3500 K), ab 10 000 mit Leerzeichen-Gruppierung wie üblich */
  const guZahl=(v,d)=>typeof v!=="number"?String(v):v.toLocaleString("de-DE",Object.assign({useGrouping:Math.abs(v)>=10000},d==null?{maximumFractionDigits:6}:{minimumFractionDigits:d,maximumFractionDigits:d}));
  const guFmt=v=>v===null||v===undefined?"–":typeof v==="boolean"?(v?"Ja":"Nein"):typeof v==="number"?guZahl(v):String(v);
  const guWert=(b,st,D)=>guObj(b)?("state" in b?st[b.state]:D[b.derived]):b;
  /* Farbtemperatur → Lichtfarbe (Näherung nach Tanner Helland), für den Schein der Leuchten */
  function guKelvin(k){ const t=Math.max(1000,Math.min(12000,+k||2700))/100; let r,g,b;
    r=t<=66?255:329.698727446*Math.pow(t-60,-0.1332047592); g=t<=66?99.4708025861*Math.log(t)-161.1195681661:288.1221695283*Math.pow(t-60,-0.0755148492);
    b=t>=66?255:t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307; const c=x=>Math.round(Math.max(0,Math.min(255,x))); return `rgb(${c(r)},${c(g)},${c(b)})`; }
  const GU_BIRNE='<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>';
  /* ---- Zeichnungen (nur feste Vorlagen der App; Werte als Zahl/Text eingesetzt und maskiert) ---- */
  const guS={
    t:(x,y,s,k)=>`<text x="${x}" y="${y}" class="gu-st${k?" "+k:""}" text-anchor="middle">${esc0(s)}</text>`,
    l:(x1,y1,x2,y2,an)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="gu-sl${an?" an":""}"/>`,
    b:(x,y,w,h,s,an)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="gu-sb${an?" an":""}"/>`+guS.t(x+w/2,y+h/2+5,s,an?"an":""),
    svg:(inhalt,vb,lab)=>`<div class="gu-svgw"><svg viewBox="${vb||"0 0 620 260"}" role="img" aria-label="${esc0(lab||"Schaubild")}" class="gu-svg">${inhalt}</svg></div>`
  };
  const guNum=v=>typeof v==="number"&&isFinite(v);
  const GU_VIS={
    Table:(x,st)=>{ const p=x.props, f=p.filter, akt=st[f.stateKey], opts=["Alle",...new Set(p.rows.map(r=>guFmt(r[f.column])))];
      const rows=p.rows.filter(r=>akt==="Alle"||guFmt(r[f.column])===akt);
      return `<div class="gu-ls-chips gu-filt">${opts.map((o,i)=>`<button type="button" class="gu-ls-chip${o===akt?" an":""}" data-filt="${i}">${esc0(o)}</button>`).join("")}</div>
        <div class="gu-tabw"><table class="gu-tab"><thead><tr>${p.columns.map(c=>`<th>${esc0(c.label)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${p.columns.map(c=>`<td>${esc0(guFmt(Object.prototype.hasOwnProperty.call(r,c.key)?r[c.key]:null))}</td>`).join("")}</tr>`).join("")||`<tr><td colspan="${p.columns.length}">Keine Einträge</td></tr>`}</tbody></table></div><small class="gu-anz">${rows.length} von ${p.rows.length}</small>`; },
    LightPreview:(x,st,D)=>{ const G=x.props.groups.map(g=>({label:g.label,n:Math.max(0,Math.min(12,Math.round(+guWert(g.count,st,D)||0))),lv:Math.max(0,Math.min(100,+guWert(g.level,st,D)||0)),k:+guWert(g.kelvin,st,D)||3000}));
      const tot=G.reduce((s,g)=>s+g.n,0)||1; let i=0, h=""; const W=620, w=W/tot;
      G.forEach((g,gi)=>{ const c=guKelvin(g.k); const x0=i*w; for(let j=0;j<g.n;j++,i++){ const cx=(i+.5)*w, br=Math.min(70,w*.55);
          h+=`<path d="M${cx-9} 34 L${cx-br} 210 L${cx+br} 210 L${cx+9} 34 Z" fill="${c}" opacity="${(g.lv/100*.75).toFixed(3)}"/><rect x="${cx-14}" y="22" width="28" height="12" rx="4" class="gu-sb"/><circle cx="${cx}" cy="36" r="5" class="gu-sp"${g.lv>0?` style="fill:${c};stroke:none"`:""}/>`; }
        if(g.label&&g.n) h+=guS.t(x0+g.n*w/2,240,g.label+" · "+(g.lv>0?guZahl(Math.round(g.lv))+" %":"aus"),"k"); });
      return guS.svg(`<line x1="0" y1="212" x2="620" y2="212" class="gu-sl"/>`+h,"0 0 620 250","Lichtvorschau"); },
    Schematic:(x,st,D)=>{ const p=x.props, v={}; Object.entries(p.values).forEach(([k,b])=>{ v[k]=guWert(b,st,D); }); const S=guS, f=(n,u)=>guNum(n)?guZahl(Math.round(n*100)/100)+(u?" "+u:""):"–";
      switch(p.kind){
        case "voltageDrop": { const ok=guNum(v.endV); return S.svg(S.b(10,95,140,60,f(v.sourceV,"V"),true)+S.l(150,125,470,125,true)+S.b(470,95,140,60,ok?f(v.endV,"V"):"Modellgrenze",ok)+S.t(310,105,"Leitung · "+f(v.lengthM,"m"))+S.t(310,160,"ΔU = "+f(v.dropV,"V"),"k"),"0 0 620 250","Spannungsfall auf der Leitung"); }
        case "powerTriangle": { const P=+v.active||0, Q=+v.reactive||0, sk=Math.min(440/Math.max(P,1),170/Math.max(Q,1)), x2=60+P*sk, y2=220-Q*sk;
          return S.svg(`<path d="M60 220 L${x2} 220 L${x2} ${y2} Z" class="gu-sf"/>`+S.l(60,220,x2,220,true)+S.l(x2,220,x2,y2,false)+S.l(60,220,x2,y2,true)+S.t((60+x2)/2,244,"P = "+f(P,"W"))+`<text x="${x2+10}" y="${(220+y2)/2}" class="gu-st">${esc0("Q = "+f(Q,"var"))}</text>`+`<text x="${(60+x2)/2-14}" y="${(220+y2)/2-10}" class="gu-st k" text-anchor="end">${esc0("S = "+f(v.apparent,"VA"))}</text>`+`<text x="96" y="212" class="gu-st">${esc0("φ = "+f(v.angle,"°"))}</text>`,"0 0 620 260","Leistungsdreieck"); }
        case "resistors": { const reihe=v.mode==="Reihe"; let h=S.b(10,100,110,56,f(v.voltageV,"V"),true);
          if(reihe) h+=S.l(120,128,180,128,true)+S.b(180,104,140,48,"R1 "+f(v.r1,"Ω"),true)+S.l(320,128,360,128,true)+S.b(360,104,140,48,"R2 "+f(v.r2,"Ω"),true)+S.l(500,128,560,128,true)+S.l(560,128,560,220,true)+S.l(560,220,65,220,true)+S.l(65,220,65,156,true);
          else h+=S.l(120,128,200,128,true)+S.l(200,60,200,200,true)+S.l(200,60,260,60,true)+S.b(260,36,150,48,"R1 "+f(v.r1,"Ω"),true)+S.l(200,200,260,200,true)+S.b(260,176,150,48,"R2 "+f(v.r2,"Ω"),true)+S.l(410,60,480,60,true)+S.l(410,200,480,200,true)+S.l(480,60,480,240,true)+S.l(480,240,65,240,true)+S.l(65,240,65,156,true);
          return S.svg(h,"0 0 620 260",reihe?"Reihenschaltung":"Parallelschaltung"); }
        case "energyFlow": { const pv=+v.pvKw||0, ba=+v.batteryKw||0, lo=+v.loadKw||0, g=+v.gridKw||0;
          return S.svg(S.b(10,25,150,56,"PV "+f(pv,"kW"),pv>0)+S.b(10,180,150,56,"Akku "+f(ba,"kW"),ba!==0)+S.l(160,53,240,118,pv>0)+S.l(160,208,240,142,ba!==0)+S.b(240,102,140,56,"Haus",true)+S.l(380,118,460,53,lo>0)+S.l(380,142,460,208,g!==0)+S.b(460,25,150,56,"Last "+f(lo,"kW"),lo>0)+S.b(460,180,150,56,(g>0?"Bezug ":g<0?"Einspeisung ":"Netz ")+f(Math.abs(g),"kW"),g!==0),"0 0 620 260","Energiefluss"); }
        case "twoWay": { const oben=String(v.a).includes("1"), unten2=String(v.b).includes("1"), an=!!v.on;
          return S.svg(S.b(10,100,110,52,"Schalter A",true)+S.l(120,126,200,oben?60:192,true)+S.l(200,60,420,60,oben)+S.l(200,192,420,192,!oben)+S.l(420,unten2?60:192,500,126,an)+S.b(500,100,110,52,"Schalter B",an)+S.t(310,48,"Pfad 1")+S.t(310,222,"Pfad 2")+`<circle cx="555" cy="210" r="16" class="gu-sp${an?" an lampe":""}"/>`+S.t(555,248,an?"Licht an":"Licht aus","k"),"0 0 620 260","Wechselschaltung"); }
        case "impulse": { const an=!!v.on; return S.svg(S.b(20,100,140,56,"Taster",true)+S.l(160,128,230,128,true)+S.b(230,100,160,56,"Stromstoßschalter",an)+S.l(390,128,460,128,an)+S.b(460,100,140,56,an?"Licht an":"Licht aus",an),"0 0 620 250","Stromstoßschalter"); }
        case "shutter": { const pos=Math.max(0,Math.min(100,+v.position||0)), hh=180*pos/100; let lam=""; for(let y=44+hh%12;y<44+hh;y+=12) lam+=`<line x1="214" y1="${y}" x2="406" y2="${y}" class="gu-sl"/>`;
          return S.svg(`<rect x="210" y="40" width="200" height="184" rx="6" class="gu-sglas"/><rect x="210" y="40" width="200" height="${hh+4}" rx="4" class="gu-sb an"/>`+lam+S.t(310,250,f(pos,"%")+" geschlossen","k"),"0 0 620 260","Rollladen"); }
        case "roomGrid": { const W=+v.widthM||1, L=+v.lengthM||1, c=Math.max(1,Math.min(12,Math.round(+v.cols||1))), r=Math.max(1,Math.min(12,Math.round(+v.rows||1))), k=Math.min(520/W,190/L), w=W*k, h=L*k, x0=(620-w)/2, y0=40; let d="";
          for(let i=0;i<c;i++) for(let j=0;j<r;j++) d+=`<circle cx="${x0+(i+.5)*w/c}" cy="${y0+(j+.5)*h/r}" r="7" class="gu-sp an lampe"/>`;
          return S.svg(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="6" class="gu-sglas"/>`+d+S.t(310,26,f(W,"m")+" × "+f(L,"m")),"0 0 620 250","Spot-Raster"); }
      } return ""; },
    Bars:(x,st,D)=>{ const L=x.props.items.map(b=>({l:b.label,v:+guWert(b.value,st,D),m:b.max!==undefined?+guWert(b.max,st,D):null,u:b.unit||""}));
      const mx=Math.max(...L.map(b=>guNum(b.v)?b.v:0),...L.map(b=>guNum(b.m)?b.m:0),1e-9);
      return L.map(b=>`<div class="gu-bar"><span><span>${esc0(b.l)}</span><b>${guNum(b.v)?esc0(guZahl(Math.round(b.v*100)/100)+(b.u?" "+b.u:"")):"–"}</b></span><span class="gu-ls-bar"><i style="width:${guNum(b.v)?Math.max(0,Math.min(100,b.v/(guNum(b.m)?b.m:mx)*100)):0}%"></i></span></div>`).join(""); },
    BarChart:(x,st,D)=>{ const p=x.props, v=Array.isArray(p.values)?p.values:guWert(p.values,st,D); if(!Array.isArray(v)) return `<div class="gu-mf" style="display:flex">Mit diesen Werten nicht darstellbar</div>`;
      const mx=Math.max(...v,1e-9), n=v.length, bw=600/n; let h="";
      v.forEach((z,i)=>{ const hh=Math.max(0,z)/mx*170, mehr=p.base&&p.base[i]!==undefined&&z>p.base[i]+1e-9; h+=`<rect x="${10+i*bw+bw*.15}" y="${200-hh}" width="${bw*.7}" height="${hh}" rx="2" class="gu-bc${mehr?" an":""}"/>`+(n<=24&&i%3===0?S0(10+i*bw+bw/2,222,String(i)):""); });
      return (p.label?`<div class="gu-lz"><span>${esc0(p.label)}</span><b>max. ${esc0(guZahl(Math.round(mx*100)/100))} ${esc0(p.unit)}</b></div>`:"")+guS.svg(h,"0 0 620 230",p.label||"Diagramm"); },
    Steps:(x,st)=>{ const p=x.props, i=Math.max(0,Math.min(p.steps.length-1,+st[p.stateKey]||0)), s=p.steps[i], akt=new Set(s.active||[]); let g="";
      if(p.graph){ /* passt immer in die Kartenbreite (Max 13.12.2026: verkleinern statt wischen); Linien enden am Kastenrand */
        const zeichne=(pos,vb,bw)=>{ const N={}; p.graph.nodes.forEach(nd=>{ N[nd.id]=Object.assign({},nd,pos(nd)); }); let h=""; const hw=bw/2, hh=21;
          const rand=(ux,uy)=>Math.min(Math.abs(ux)>1e-6?hw/Math.abs(ux):1e9,Math.abs(uy)>1e-6?hh/Math.abs(uy):1e9)+4;
          p.graph.edges.forEach(ed=>{ const a=N[ed.source], b=N[ed.target], an=akt.has(a.id)&&akt.has(b.id), dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, r=rand(ux,uy);
            if(L>2*r) h+=guS.l(a.x+ux*r,a.y+uy*r,b.x-ux*r,b.y-uy*r,an);
            if(ed.label) h+=`<text x="${(a.x+b.x)/2+(Math.abs(uy)>Math.abs(ux)?8:0)}" y="${(a.y+b.y)/2-(Math.abs(uy)>Math.abs(ux)?0:8)}" class="gu-st k" text-anchor="${Math.abs(uy)>Math.abs(ux)?"start":"middle"}">${esc0(ed.label)}</text>`; });
          p.graph.nodes.forEach(nd=>{ const q=N[nd.id]; h+=guS.b(q.x-hw,q.y-hh,bw,42,nd.label,akt.has(nd.id)); }); return guS.svg(h,vb,s.title); };
        g=zeichne(n=>({x:n.x,y:n.y}),"0 0 620 280",120); }
      return `<div class="gu-ls-chips">${p.steps.map((z,j)=>`<button type="button" class="gu-ls-chip${j===i?" an":""}" data-schritt-i="${j}">${j+1}. ${esc0(z.title)}</button>`).join("")}</div>
        <div class="gu-ls-titel">${esc0(s.title)}</div>${s.description?`<div class="gu-text">${esc0(s.description)}</div>`:""}${g}
        ${s.metrics?`<div class="gu-kz">${Object.entries(s.metrics).map(([k,v])=>`<span><small>${esc0(k)}</small><b>${esc0(typeof v==="number"?guZahl(v):v)}</b></span>`).join("")}</div>`:""}
        <div class="gu-weiter"><button type="button" class="gu-knopf" data-schritt-d="-1"${i===0?" disabled":""}>Zurück</button><button type="button" class="gu-knopf an" data-schritt-d="1"${i===p.steps.length-1?" disabled":""}>Weiter</button></div>`; },
    DecisionTree:(x,st)=>{ const p=x.props, pfad=String(st[p.stateKey]||p.start).split(">"), n=p.tree[pfad[pfad.length-1]]||p.tree[p.start];
      return `<small class="gu-anz">Schritt ${pfad.length}</small>${n.result?`<div class="gu-erg"><span class="gu-fdot"></span><b>${esc0(n.result)}</b></div>`:`<div class="gu-ls-titel">${esc0(n.question)}</div><div class="gu-antw">${n.answers.map((a,i)=>`<button type="button" class="gu-knopf" data-antw="${i}">${esc0(a.label)}</button>`).join("")}</div>`}
        <div class="gu-weiter"><button type="button" class="gu-knopf" data-dt="zurueck"${pfad.length<2?" disabled":""}>Zurück</button>${pfad.length>1?`<button type="button" class="gu-knopf" data-dt="neu">Neu starten</button>`:""}</div>`; }
  };
  const S0=(x,y,s)=>guS.t(x,y,s,"k");
  function guHTML(spec,st,D){ const e=esc0;
    const kn=(x,tiefe)=>{ const p=x.props, id=e(x.id);
      switch(x.type){
        case "Card": return `<div class="gu-card${tiefe>1?" innen":""}" data-n="${id}"><div class="gu-titel">${e(p.title)}</div>${x.children.map(c=>kn(c,tiefe+1)).join("")}</div>`;
        case "Row": return `<div class="gu-row" data-n="${id}">${x.children.map(c=>kn(c,tiefe)).join("")}</div>`;
        case "Column": return `<div class="gu-col" data-n="${id}">${x.children.map(c=>kn(c,tiefe)).join("")}</div>`;
        case "Text": return `<div class="gu-text" data-n="${id}" data-b="${e(JSON.stringify(p.value))}">${e(guFmt(guWert(p.value,st,D)))}</div>`;
        case "Metric": { const v=guWert(p.value,st,D); return `<div class="gu-metric${v===null?" leer":""}" data-n="${id}" data-b="${e(JSON.stringify(p.value))}" data-d="${p.decimals}"><small>${e(p.label)}</small><b><span class="gu-mz">${v===null?"–":e(typeof v==="number"?guZahl(v,p.decimals):guFmt(v))}</span>${p.unit?` <span class="gu-me">${e(p.unit)}</span>`:""}</b><span class="gu-mf">Mit diesen Werten nicht berechenbar</span></div>`; }
        case "Slider": { const v=st[p.stateKey], pr=(v-p.min)/(p.max-p.min)*100;
          return `<label class="gu-slider" data-n="${id}"><span class="gu-lz"><span>${e(p.label)}</span><b data-wert="${e(p.stateKey)}" data-u="${e(p.unit)}">${e(guZahl(v))}${p.unit?" "+e(p.unit):""}</b></span>
            <input type="range" data-k="${e(p.stateKey)}" min="${p.min}" max="${p.max}" step="${p.step}" value="${v}" style="--p:${pr}%" aria-label="${e(p.label)}"></label>`; }
        case "NumberInput": { const v=st[p.stateKey];
          return `<div class="gu-zahl" data-n="${id}"><span class="gu-lz"><span>${e(p.label)}</span></span><div class="gu-zf">
            <button type="button" class="gu-zb" data-schritt="-1" aria-label="weniger">−</button>
            <span class="gu-zin"><input type="text" inputmode="decimal" data-k="${e(p.stateKey)}" data-min="${p.min}" data-max="${p.max}" data-step="${p.step}" value="${e(guZahl(v))}" aria-label="${e(p.label)}">${p.unit?`<i>${e(p.unit)}</i>`:""}</span>
            <button type="button" class="gu-zb" data-schritt="1" aria-label="mehr">+</button></div><span class="gu-zfehl">Erlaubt: ${e(guZahl(p.min))} – ${e(guZahl(p.max))}${p.unit?" "+e(p.unit):""}</span></div>`; }
        case "Select": case "Tabs": { const v=st[p.stateKey], seg=x.type==="Tabs"||(p.options.length<=4&&p.options.every(o=>o.label.length<=14));
          const akt=p.options.find(o=>guGleich(o.value,v));
          if(seg) return `<div class="gu-wahl${x.type==="Tabs"?" tabs":""}" data-n="${id}">${x.type==="Tabs"?"":`<span class="gu-lz"><span>${e(p.label)}</span></span>`}<div class="gu-seg" role="radiogroup" aria-label="${e(p.label)}">${p.options.map((o,i)=>`<button type="button" role="radio" class="gu-segb${guGleich(o.value,v)?" an":""}" data-k="${e(p.stateKey)}" data-i="${i}" aria-checked="${guGleich(o.value,v)}">${e(o.label)}</button>`).join("")}</div></div>`;
          return `<div class="gu-wahl" data-n="${id}"><span class="gu-lz"><span>${e(p.label)}</span></span><button type="button" class="gu-mknopf" data-k="${e(p.stateKey)}" aria-haspopup="menu"><span>${e(akt?akt.label:guFmt(v))}</span>${sv('<path d="m7 10 5 5 5-5"/>')}</button></div>`; }
        case "Toggle": { const v=!!st[p.stateKey]; return `<button type="button" class="gu-toggle${v?" an":""}" data-n="${id}" data-k="${e(p.stateKey)}" role="switch" aria-checked="${v}"><span>${e(p.label)}</span><i></i></button>`; }
        case "Lamp": return `<button type="button" class="gu-lampe" data-n="${id}" data-k="${e(p.stateKey)}" role="switch" aria-label="${e(p.label)}"><span class="gu-glas">${sv(GU_BIRNE)}</span><b>${e(p.label)}</b><small></small></button>`;
        case "LightScenes": { const ed=!!p.editable;
          return `<div class="gu-ls${ed?" frei":""}" data-n="${id}"><div class="gu-ls-chips" role="tablist">${p.scenes.map((s,i)=>`<button type="button" role="tab" class="gu-ls-chip" data-i="${i}">${e(s.label)}</button>`).join("")}</div>
            <div class="gu-ls-titel"></div>
            <div class="gu-ls-spots" style="--n:${Math.min(4,p.lights.length)}">${p.lights.map(l=>`<${ed?'button type="button"':"div"} class="gu-ls-spot" data-li="${e(l.id)}"${ed?` aria-label="${e(l.name)} an/aus"`:""}><span class="gu-ls-glow"><i></i></span><b></b><small>${e(l.short||l.name)}</small></${ed?"button":"div"}>`).join("")}</div>
            <div class="gu-ls-liste">${p.lights.map(l=>`<div class="gu-ls-zeile" data-li="${e(l.id)}"><${ed?'button type="button"':"div"} class="gu-ls-kopf"><span class="gu-ls-ic">${sv(GU_BIRNE)}</span><span class="gu-ls-nm"><b>${e(l.name)}</b><small></small></span><span class="gu-ls-bar"><i></i></span><span class="gu-ls-pz"></span></${ed?"button":"div"}>${ed?`<div class="gu-ls-regler" hidden>
              <label class="gu-slider"><span class="gu-lz"><span>Helligkeit</span><b data-rw="l"></b></span><input type="range" data-teil="l" min="0" max="100" step="1" aria-label="Helligkeit ${e(l.name)}"></label>
              <label class="gu-slider"><span class="gu-lz"><span>Farbtemperatur</span><b data-rw="k"></b></span><input type="range" data-teil="k" min="2000" max="6500" step="100" aria-label="Farbtemperatur ${e(l.name)}"></label></div>`:""}</div>`).join("")}</div>
            ${p.note?`<div class="gu-ls-note">${e(p.note)}</div>`:""}</div>`; }
        case "Button": { const a=p.action;
          if(a.type==="server") return `<button type="button" class="gu-knopf gesperrt" data-n="${id}" disabled title="Speichern auf dem Server gibt es in den Apps noch nicht">${e(p.label)}<small>noch nicht verfügbar</small></button>`;
          if(a.type==="copy") return `<button type="button" class="gu-knopf kopie" data-n="${id}" data-akt="copy">${sv(I_KOPIE)}<span>${e(p.label)}</span></button>`;
          return `<button type="button" class="gu-knopf" data-n="${id}" data-akt="set">${e(p.label)}</button>`; }
        case "Table": if(p.filter) return `<div class="gu-tabf" data-n="${id}" data-vis="Table">${GU_VIS.Table(x,st,D)}</div>`;
          return `<div class="gu-tabw" data-n="${id}"><table class="gu-tab"><thead><tr>${p.columns.map(c=>`<th>${e(c.label)}</th>`).join("")}</tr></thead><tbody>${p.rows.map(r=>`<tr>${p.columns.map(c=>`<td>${e(guFmt(Object.prototype.hasOwnProperty.call(r,c.key)?r[c.key]:null))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        case "Checklist": return `<div class="gu-liste" data-n="${id}"><div class="gu-fort"><span class="gu-ls-bar"><i></i></span><small></small></div>${p.items.map(it=>`<button type="button" class="gu-punkt${st[it.stateKey]?" an":""}" data-k="${e(it.stateKey)}" role="checkbox" aria-checked="${!!st[it.stateKey]}"><i></i><span>${e(it.label)}</span></button>`).join("")}</div>`;
        case "QuantityTable": { const cur=p.currency===undefined?"€":p.currency;
          return `<div class="gu-qt" data-n="${id}"><div class="gu-tabw"><table class="gu-tab"><thead><tr><th>Position</th><th class="r">Menge</th><th class="r ez">Einzeln</th><th class="r">Summe</th></tr></thead><tbody>${p.items.map((it,i)=>`<tr><td>${e(it.name)}</td><td class="r"><span class="gu-qin"><input type="text" inputmode="decimal" data-q="${i}" value="${e(guZahl(st[x.id+".q"+i]))}" aria-label="Menge ${e(it.name)}">${it.unit?`<i>${e(it.unit)}</i>`:""}</span></td><td class="r ez">${e(guZahl(it.price,2))} ${e(cur)}</td><td class="r" data-sum="${i}"></td></tr>`).join("")}</tbody></table></div><div class="gu-qtsum"><span>Summe netto</span><b data-total></b></div></div>`; }
        default: if(GU_VIS[x.type]) return `<div class="gu-vis gu-v-${x.type}" data-n="${id}" data-vis="${x.type}">${GU_VIS[x.type](x,st,D)}</div>`;
      } return ""; };
    return kn(spec.root,1)+`<div class="gu-hinw" hidden></div>`; }
  /* Anzeige an den Zustand angleichen, ohne neu zu zeichnen (Schieberegler bleibt beim Ziehen erhalten) */
  function guSync(el){ const G=el._gu; if(!G) return; const {spec,st}=G, D=guAbgeleitet(spec,st), knot=guKnoten(spec);
    el.querySelectorAll(".gu-text[data-b]").forEach(x=>{ x.textContent=guFmt(guWert(JSON.parse(x.dataset.b),st,D)); });
    el.querySelectorAll(".gu-metric[data-b]").forEach(x=>{ const v=guWert(JSON.parse(x.dataset.b),st,D); x.classList.toggle("leer",v===null);
      x.querySelector(".gu-mz").textContent=v===null?"–":typeof v==="number"?guZahl(v,+x.dataset.d):guFmt(v); });
    el.querySelectorAll('input[type="range"][data-k]').forEach(x=>{ const v=st[x.dataset.k]; if(String(x.value)!==String(v)) x.value=v; x.style.setProperty("--p",((v-x.min)/(x.max-x.min)*100)+"%"); });
    el.querySelectorAll("b[data-wert]").forEach(x=>{ x.textContent=guZahl(st[x.dataset.wert])+(x.dataset.u?" "+x.dataset.u:""); });
    el.querySelectorAll('.gu-zin input[data-k]').forEach(x=>{ if(document.activeElement!==x){ x.value=guZahl(st[x.dataset.k]); x.closest(".gu-zahl").classList.remove("falsch"); } });
    el.querySelectorAll(".gu-segb[data-k]").forEach(x=>{ const o=knot[x.closest("[data-n]").dataset.n].props.options[+x.dataset.i], an=guGleich(o.value,st[x.dataset.k]); x.classList.toggle("an",an); x.setAttribute("aria-checked",an); });
    el.querySelectorAll(".gu-mknopf[data-k]").forEach(x=>{ const o=knot[x.closest("[data-n]").dataset.n].props.options.find(o=>guGleich(o.value,st[x.dataset.k])); x.firstElementChild.textContent=o?o.label:guFmt(st[x.dataset.k]); });
    el.querySelectorAll(".gu-toggle[data-k],.gu-punkt[data-k]").forEach(x=>{ const an=!!st[x.dataset.k]; x.classList.toggle("an",an); x.setAttribute("aria-checked",an); });
    el.querySelectorAll(".gu-lampe[data-k]").forEach(x=>{ const p=knot[x.dataset.n].props, an=!!st[x.dataset.k];
      const h=p.brightness!==undefined?guWert(p.brightness,st,D):100, k=p.temperature!==undefined?guWert(p.temperature,st,D):3000;
      x.classList.toggle("an",an); x.setAttribute("aria-checked",an); x.style.setProperty("--licht",guKelvin(k)); x.style.setProperty("--hell",an?Math.max(.12,Math.min(1,(+h||0)/100)):0);
      x.querySelector("small").textContent=an?(typeof h==="number"?guZahl(Math.round(h))+" %":"An"):"Aus"; });
    el.querySelectorAll(".gu-ls[data-n]").forEach(x=>guLSSync(x,knot[x.dataset.n],st));
    el.querySelectorAll("[data-vis]").forEach(x=>{ const h=GU_VIS[x.dataset.vis](knot[x.dataset.n],st,D); if(x._h!==h){ x._h=h; x.innerHTML=h; } });
    el.querySelectorAll(".gu-liste[data-n]").forEach(x=>{ const L=knot[x.dataset.n].props.items, n=L.filter(it=>st[it.stateKey]).length; x.querySelector(".gu-fort i").style.width=(n/L.length*100)+"%"; x.querySelector(".gu-fort small").textContent=n+" von "+L.length+" erledigt"; });
    el.querySelectorAll(".gu-qt[data-n]").forEach(x=>{ const nd=knot[x.dataset.n], cur=nd.props.currency===undefined?"€":nd.props.currency; let s=0;
      nd.props.items.forEach((it,i)=>{ const q=st[nd.id+".q"+i], z=q*it.price; s+=z; x.querySelector('[data-sum="'+i+'"]').textContent=guZahl(z,2)+" "+cur; const inp=x.querySelector('[data-q="'+i+'"]'); if(document.activeElement!==inp){ inp.value=guZahl(q); inp.parentNode.classList.remove("falsch"); } });
      x.querySelector("[data-total]").textContent=guZahl(s,2)+" "+cur; });
    el.querySelectorAll('.gu-knopf[data-akt="set"]').forEach(x=>{ const ac=knot[x.dataset.n].props.action; if(ac.type!=="setState") return; const v=ac.values; x.classList.toggle("an",Object.keys(v).every(k=>guGleich(st[k],v[k]))); }); }
  function guLSSzene(node,st){ const p=node.props; return p.scenes.find(s=>s.id===st[p.stateKey])||p.scenes[0]; }
  function guLSSync(x,node,st){ const p=node.props, sc=guLSSzene(node,st);
    x.querySelectorAll(".gu-ls-chip").forEach(c=>{ const an=p.scenes[+c.dataset.i]===sc; c.classList.toggle("an",an); c.setAttribute("aria-selected",an); });
    x.querySelector(".gu-ls-titel").textContent=p.room?sc.label+" – "+p.room:sc.label;
    p.lights.forEach(l=>{ const lv=+st[guLSKey(node.id,sc.id,l.id,"l")]||0, kv=+st[guLSKey(node.id,sc.id,l.id,"k")]||3000, an=lv>0, c=guKelvin(kv).slice(4,-1), h=Math.pow(lv/100,0.7);
      const sel='[data-li="'+(window.CSS&&CSS.escape?CSS.escape(l.id):l.id)+'"]', sp=x.querySelector(".gu-ls-spot"+sel), z=x.querySelector(".gu-ls-zeile"+sel);
      for(const y of [sp,z]){ if(!y) continue; y.classList.toggle("an",an); { const [r,g,b]=c.split(","); y.style.setProperty("--lr",r); y.style.setProperty("--lg",g); y.style.setProperty("--lb",b); } for(let r=1;r<=6;r++) y.style.setProperty("--r"+r,(0.15*Math.max(0,Math.min(1,lv/100*6-(r-1)))).toFixed(3)); y.style.setProperty("--lv",lv+"%"); }
      if(sp) sp.querySelector("b").textContent=an?guZahl(Math.round(lv))+" %":"Aus";
      if(z){ z.querySelector(".gu-ls-nm small").textContent=an?guZahl(kv)+" K":"Aus"; z.querySelector(".gu-ls-pz").textContent=guZahl(Math.round(lv))+" %";
        z.querySelectorAll("input[data-teil]").forEach(i=>{ const v=i.dataset.teil==="l"?lv:kv; if(String(i.value)!==String(v)) i.value=v; i.style.setProperty("--p",((v-i.min)/(i.max-i.min)*100)+"%"); });
        z.querySelectorAll("b[data-rw]").forEach(b=>{ b.textContent=b.dataset.rw==="l"?guZahl(Math.round(lv))+" %":guZahl(kv)+" K"; }); } }); }
  function guKnoten(spec){ if(spec._kn) return spec._kn; const K={}; const geh=x=>{ K[x.id]=x; (x.children||[]).forEach(geh); }; geh(spec.root); return spec._kn=K; }
  /* ---- Zustand ändern: atomar prüfen, sonst alter Zustand bleibt ---- */
  function guSetze(el,werte){ const G=el._gu; if(!G) return false; const neu=Object.assign({},G.st,werte), f=guWertFehler(G.spec,neu,werte);
    if(f){ guHinweis(el,"Änderung abgelehnt: "+f); guSync(el); return false; }
    G.st=neu; guSync(el); guMerke(el); return true; }
  function guHinweis(el,t){ const h=el.querySelector(":scope>.gu-hinw"); if(!h) return; h.textContent=t; h.hidden=false; clearTimeout(h._t); h._t=setTimeout(()=>{ h.hidden=true; },3500); }
  function guMerke(el){ const G=el._gu; if(!G.m) return; G.m.gu=Object.assign({},G.m.gu||{},{[G.key]:Object.assign({},G.st)});
    clearTimeout(ELIO._guT); ELIO._guT=setTimeout(()=>{ try{ if(!ELIO.streamt) elioSichern(); else guMerkeSpaeter(); }catch(e){} },500); }
  function guMerkeSpaeter(){ clearTimeout(ELIO._guT); ELIO._guT=setTimeout(()=>{ try{ if(!ELIO.streamt) elioSichern(); else guMerkeSpaeter(); }catch(e){} },800); }
  /* ---- Einbau in den Chat ---- */
  const GU_SPEC=new Map(), GU_CACHE=new Map();
  function guHash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }
  function guLaden(code){ const src=String(code||"").trim(); if(GU_CACHE.has(src)) return GU_CACHE.get(src);
    const r=guPruefen(src); if(r.ok) r.teile.forEach((t,i)=>{ if(t.spec){ t.h=guHash(src)+"-"+i; GU_SPEC.set(t.h,t.spec); } });
    if(GU_CACHE.size>200) GU_CACHE.clear(); GU_CACHE.set(src,r); return r; }
  function guStart(spec){ return Object.assign({},spec.initialState); }
  function elioGenUI(code,offen){ guInit();
    if(offen) return `<div class="gu-bau"><span class="gu-sp"></span>Interaktive Ansicht wird aufgebaut …</div>`;
    const r=guLaden(code);
    if(!r.ok) return `<div class="gu-fehler"><span class="gu-fdot"></span><div><b>Interaktive Ansicht nicht verfügbar</b><small>Elios Beschreibung war nicht gültig – der Text oben gilt weiter.</small><details><summary>Warum?</summary><ul>${r.fehler.slice(0,6).map(f=>`<li>${esc0(f)}</li>`).join("")}${r.fehler.length>6?`<li>… und ${r.fehler.length-6} weitere</li>`:""}</ul></details></div></div>`;
    return r.teile.map(t=>t.spec?`<div class="gu" data-gu="${t.h}" data-bid="${esc0(t.spec.blockId)}">${guHTML(t.spec,guStart(t.spec),guAbgeleitet(t.spec,guStart(t.spec)))}</div>`:elioAbsatz0(t.text)).join(""); }
  /* Gespeicherten Zustand aus der Nachricht holen (Chat neu geöffnet / neu geladen) */
  function guBinden(el){ const spec=GU_SPEC.get(el.dataset.gu); if(!spec) return; const mw=el.closest(".elio-mw[data-mi]"), m=mw?ELIO.verlauf[+mw.dataset.mi]:null;
    const gleiche=mw?[...mw.querySelectorAll(".gu[data-bid]")].filter(x=>x.dataset.bid===el.dataset.bid):[el], n=Math.max(0,gleiche.indexOf(el)), key=spec.blockId+(n?"#"+n:"");
    let st=guStart(spec); const alt=m&&m.gu&&m.gu[key]; if(guObj(alt)){ const neu=Object.assign({},st,alt); if(!guWertFehler(spec,neu,alt)) st=neu; }
    el._gu={spec,st,m:m||null,key}; guSync(el); }
  function guInit(){ if(ELIO._guInit) return; ELIO._guInit=true;
    const binde=()=>document.querySelectorAll(".gu[data-gu]").forEach(el=>{ if(!el._gu) guBinden(el); });
    new MutationObserver(binde).observe(document.documentElement,{childList:true,subtree:true});
    const block=t=>{ const el=t&&t.closest&&t.closest(".gu[data-gu]"); if(el&&!el._gu) guBinden(el); return el&&el._gu?el:null; };
    document.addEventListener("input",ev=>{ const x=ev.target, el=block(x); if(!el) return;
      if(x.type==="range"&&x.dataset.k) guSetze(el,{[x.dataset.k]:+x.value});
      else if(x.type==="range"&&x.dataset.teil){ const ls=x.closest(".gu-ls"), node=guKnoten(el._gu.spec)[ls.dataset.n], sc=guLSSzene(node,el._gu.st); guSetze(el,{[guLSKey(node.id,sc.id,x.closest(".gu-ls-zeile").dataset.li,x.dataset.teil)]:+x.value}); }
      else if(x.dataset.q!==undefined&&x.closest(".gu-qt")){ const nd=guKnoten(el._gu.spec)[x.closest(".gu-qt").dataset.n], v=Number(String(x.value).replace(/\s/g,"").replace(",",".")), ok=x.value.trim()!==""&&isFinite(v)&&v>=0&&v<=100000;
        x.parentNode.classList.toggle("falsch",!ok); if(ok) guSetze(el,{[nd.id+".q"+x.dataset.q]:v}); }
      else if(x.closest(".gu-zin")){ const v=Number(String(x.value).replace(/\s/g,"").replace(",",".")), ok=x.value.trim()!==""&&isFinite(v)&&v>=+x.dataset.min&&v<=+x.dataset.max;
        x.closest(".gu-zahl").classList.toggle("falsch",!ok); if(ok){ el._gu.st[x.dataset.k]!==v&&guSetze(el,{[x.dataset.k]:v}); } } });
    document.addEventListener("focusout",ev=>{ const x=ev.target; if(x.closest&&x.closest(".gu-zin,.gu-qin")){ const el=block(x); if(el) setTimeout(()=>guSync(el),0); } });
    document.addEventListener("keydown",ev=>{ const x=ev.target; if(ev.key==="Enter"&&x.closest&&x.closest(".gu-zin,.gu-qin")) x.blur(); if(ev.key==="Escape") guMenuZu(); });
    document.addEventListener("click",ev=>{ const t=ev.target; if(!(t.closest&&t.closest(".gu-menu,.gu-mknopf"))) guMenuZu();
      const el=block(t); if(!el) return; const G=el._gu, knot=guKnoten(G.spec);
      const zb=t.closest(".gu-zb"); if(zb){ const inp=zb.parentNode.querySelector("input"), k=inp.dataset.k, s=+inp.dataset.step, v=Math.round((G.st[k]+(+zb.dataset.schritt)*s)/s)*s;
        guSetze(el,{[k]:Math.min(+inp.dataset.max,Math.max(+inp.dataset.min,+v.toFixed(10)))}); return; }
      const seg=t.closest(".gu-segb"); if(seg){ const o=knot[seg.closest("[data-n]").dataset.n].props.options[+seg.dataset.i]; guSetze(el,{[seg.dataset.k]:o.value}); return; }
      const mk=t.closest(".gu-mknopf"); if(mk){ guMenuAuf(el,mk); return; }
      const mi=t.closest(".gu-mi"); if(mi){ const o=knot[mi.dataset.n].props.options[+mi.dataset.i]; guMenuZu(); guSetze(el,{[mi.dataset.k]:o.value}); return; }
      const sti=t.closest("[data-schritt-i],[data-schritt-d]"); if(sti&&!sti.disabled){ const nd=knot[sti.closest("[data-n]").dataset.n], k=nd.props.stateKey, i=+G.st[k]||0;
        guSetze(el,{[k]:sti.dataset.schrittI!==undefined?+sti.dataset.schrittI:Math.max(0,Math.min(nd.props.steps.length-1,i+(+sti.dataset.schrittD)))}); return; }
      const fi=t.closest("[data-filt]"); if(fi){ const nd=knot[fi.closest("[data-n]").dataset.n], f=nd.props.filter; guSetze(el,{[f.stateKey]:["Alle",...new Set(nd.props.rows.map(r=>guFmt(r[f.column])))][+fi.dataset.filt]}); return; }
      const an=t.closest("[data-antw],[data-dt]"); if(an&&!an.disabled){ const nd=knot[an.closest("[data-n]").dataset.n], p=nd.props, pf=String(G.st[p.stateKey]||p.start).split(">");
        if(an.dataset.antw!==undefined){ const n=p.tree[pf[pf.length-1]]; guSetze(el,{[p.stateKey]:pf.concat(n.answers[+an.dataset.antw].target).join(">")}); }
        else guSetze(el,{[p.stateKey]:an.dataset.dt==="neu"?p.start:pf.slice(0,-1).join(">")}); return; }
      const ch=t.closest(".gu-ls-chip"); if(ch&&ch.dataset.i!==undefined){ const node=knot[ch.closest(".gu-ls").dataset.n]; guSetze(el,{[node.props.stateKey]:node.props.scenes[+ch.dataset.i].id}); return; }
      const lk=t.closest(".gu-ls.frei .gu-ls-kopf"); if(lk){ const r=lk.parentNode.querySelector(".gu-ls-regler"); if(r){ r.hidden=!r.hidden; lk.parentNode.classList.toggle("offen",!r.hidden); } return; }
      const lsp=t.closest(".gu-ls.frei .gu-ls-spot"); if(lsp){ const node=knot[lsp.closest(".gu-ls").dataset.n], sc=guLSSzene(node,G.st), k=guLSKey(node.id,sc.id,lsp.dataset.li,"l"), v=G.st[k];
        if(v>0) lsp.dataset.vorher=v; guSetze(el,{[k]:v>0?0:(+lsp.dataset.vorher||50)}); return; }
      const sw=t.closest(".gu-toggle,.gu-punkt,.gu-lampe"); if(sw){ guSetze(el,{[sw.dataset.k]:!G.st[sw.dataset.k]}); return; }
      const kn=t.closest(".gu-knopf"); if(kn&&!kn.disabled){ const a=knot[kn.dataset.n].props.action;
        if(a.type==="setState") guSetze(el,a.values);
        else if(a.type==="update"){ const w=Object.assign({},a.set||{}); (a.toggle||[]).forEach(k=>{ w[k]=!G.st[k]; }); Object.entries(a.add||{}).forEach(([k,v])=>{ w[k]=(+G.st[k]||0)+v; }); guSetze(el,w); }
        else if(a.type==="copy"){ const D=guAbgeleitet(G.spec,G.st), o={}; Object.entries(a.values).forEach(([k,b])=>{ const v=guWert(b,G.st,D); o[k]=typeof v==="number"?+v.toFixed(6):v; });
          guKopiere(JSON.stringify(o,null,2)).then(ok=>{ const s=kn.querySelector("span"), alt=s.textContent; s.textContent=ok?"Kopiert":"Kopieren nicht möglich"; setTimeout(()=>{ s.textContent=alt; },1600); }); } } }); }
  async function guKopiere(t){ try{ await navigator.clipboard.writeText(t); return true; }catch(e){ try{ const a=document.createElement("textarea"); a.value=t; a.style.cssText="position:fixed;opacity:0"; document.body.appendChild(a); a.select(); const ok=document.execCommand("copy"); a.remove(); return ok; }catch(e2){ return false; } } }
  /* Auswahl mit vielen Einträgen: eigenes Menü der App (kein natives select) */
  function guMenuAuf(el,mk){ guMenuZu(); const w=mk.closest("[data-n]"), p=guKnoten(el._gu.spec)[w.dataset.n].props, v=el._gu.st[mk.dataset.k];
    const m=document.createElement("div"); m.className="gu-menu"; m.setAttribute("role","menu");
    m.innerHTML=p.options.map((o,i)=>`<button type="button" role="menuitemradio" class="gu-mi${guGleich(o.value,v)?" an":""}" data-n="${esc0(w.dataset.n)}" data-k="${esc0(mk.dataset.k)}" data-i="${i}" aria-checked="${guGleich(o.value,v)}">${esc0(o.label)}</button>`).join("");
    w.appendChild(m); const a=m.querySelector(".an")||m.firstElementChild; if(a) a.focus({preventScroll:true}); }
  function guMenuZu(){ document.querySelectorAll(".gu-menu").forEach(m=>m.remove()); }
  /* Für die automatischen Tests (tools/test/genui.cjs): nur Prüfen und Rechnen, nichts Schreibendes */
  window.ElioGenUI=Object.freeze({pruefen:x=>{ const r=guPruefen(x); return {ok:r.ok,fehler:r.fehler||[]}; },rechne:(name,args)=>{ const f=GU_FN[name]; if(!f) return {fehler:"nicht registriert"}; let r=null; try{ r=f.f(args); }catch(e){} return (typeof r==="number"&&isFinite(r))||guObj(r)?{wert:r}:{wert:null}; },funktionen:()=>Object.keys(GU_FN),bausteine:()=>Object.keys(GU_TYP)});
  const ELIO_GU_REGEL=`\n\nINTERAKTIVE ANSICHT: Du kannst nach einem kurzen Satz Text eine Ansicht als Block \`\`\`elio-ui mit genau einem JSON-Objekt setzen (gültiges JSON, kein Code, keine Kommentare). Entscheide nach der Absicht des Mitarbeiters:
- Vorschlag oder Festlegung („leg fest“, „was schlägst du vor“, „plan mir“, „mach mir Szenen“): zeig das Ergebnis zum Ansehen – KEINE Regler, keine Eingabefelder, keine Schalter. Zwischen Varianten umschalten (z. B. Szenen-Chips) ist in Ordnung. Lichtszenen: LightScenes ohne editable. Kennwerte als Metric oder Table.
- Selbst ausprobieren („ich will selbst einstellen“, „zum Rumprobieren“, „Rechner“, „was wäre, wenn“): dann Regler und Eingaben; Lichtszenen: LightScenes mit "editable":true (je Leuchte Helligkeit und Farbtemperatur einstellbar).
- Unklar: Vorschlag ohne Regler; biete im Text in einem Satz an, ihn zum Ausprobieren zu öffnen.
- Einfache Frage, Erklärung oder eine einzelne Rechnung: keine Ansicht (Text bzw. Rechenkarte).
- PFLICHT: Schlägst du Lichtszenen, Dimmwerte oder Lichtstimmungen vor (auch nach einer Rückfrage), zeig sie IMMER als LightScenes-Ansicht – nie als Markdown-Tabelle. Unbekannte Leuchten-Namen: „Spot 1“, „Spot 2“ … verwenden. Zeitliche Abläufe (z. B. Aufstehen: 30 % → 80 % in 10 min) als Endwert in der Szene und den Ablauf kurz in note oder im Text. Ebenso: Werte zum Vergleichen, Mengen mit Preisen, Messwerte → passende Ansicht statt Tabelle.
Lichtszenen immer so (Leuchten mit echtem Namen; short = kurze Beschriftung der Kachel; level 0 = aus; kelvin 2000–6500):
{"blockId":"sz-licht","initialState":{"szene":"alltag"},"derived":{},"root":{"id":"szenen","type":"LightScenes","props":{"room":"Schlafzimmer","stateKey":"szene","lights":[{"id":"f1","name":"SZ – Fenster 1.1","short":"1.1"},{"id":"e1","name":"SZ – Ecke 1","short":"Ecke 1"}],"scenes":[{"id":"alltag","label":"Alltag","lights":{"f1":{"level":50,"kelvin":3000},"e1":{"level":60,"kelvin":3000}}},{"id":"nacht","label":"Nacht","lights":{"f1":{"level":0},"e1":{"level":3,"kelvin":2700}}}],"note":"Vorschlag – zum Vergleichen die Szenen antippen."}}}
Weitere Bausteine (props genau so, alle genannten Pflicht außer „opt.“): Card {title} + children · Row {} + children (nebeneinander) · Column {} + children · Text {value} · Metric {label, value, unit, decimals 0–6} · Table {columns:[{key,label}], rows:[{…}], filter opt. {column, stateKey}} (Filter-Chips; stateKey Text, Start "Alle") · Checklist {items:[{label, stateKey ja/nein}]} (mit Fortschritt) · Button {label, action} · LightPreview {groups:[{label opt., count, level 0–100, kelvin}]} (Lichtkegel) · Schematic {kind, values} (Schaubild der App; kind und values: voltageDrop {sourceV,endV,lengthM,dropV} · powerTriangle {active,reactive,apparent,angle} · resistors {mode "Reihe"|"Parallel",r1,r2,voltageV} · energyFlow {pvKw,batteryKw,loadKw,gridKw} · twoWay {a,b,on} (a/b "Pfad 1"|"Pfad 2") · impulse {on} · shutter {position %} · roomGrid {widthM,lengthM,cols,rows}) · Bars {items:[{label, value, max opt., unit opt.}]} · BarChart {label opt., values (Zahlenliste oder {derived}), base opt. (Zahlenliste; höhere Werte rot), unit} · Steps {stateKey (Zahl, Start 0), steps:[{title, description opt., metrics opt. {Name: Wert}, active opt. [Knoten-ids]}], graph opt. {nodes:[{id,label,x 0–620,y 0–280}], edges:[{source,target,label opt.}]}} (Funktionsprinzip Schritt für Schritt) · QuantityTable {items:[{name, price, quantity, unit opt.}], currency opt.} (Mengen änderbar, Summen) · DecisionTree {stateKey (Text, Start = start), start, tree:{id:{question, answers:[{label,target}]} oder {result}}} (Störungsaufnahme Frage für Frage; nie gefährliche Arbeiten anleiten) · und nur zum Ausprobieren: NumberInput {label, stateKey, min, max, step, unit} · Slider {label, stateKey, min, max, step, unit} · Select {label, stateKey, options:[{label,value}]} · Tabs {label, stateKey, options} · Toggle {label, stateKey ja/nein}. LightScenes {room opt., stateKey, lights, scenes, editable opt., note opt.}.
Jeder Baustein: {"id","type","props"} (+ "children" bei Card/Row/Column), ids eindeutig. Werte (value, level, …): fester Wert oder {"state":"name"} oder {"derived":"name"}. Jeder stateKey muss in initialState stehen (Zahl für Slider/NumberInput, true/false für Toggle/Checklist, Startwert innerhalb min–max bzw. eine der options).
Aktionen: {"type":"setState","values":{…}} · {"type":"update","set":{…},"toggle":["ja/nein-Name"],"add":{"zahl-Name":1}} (z. B. Tasterimpuls) · {"type":"copy","values":{"name":{"state":"…"}}}. Andere Aktionen gibt es nicht – die Ansicht speichert und schaltet nichts, sie ist eine Vorschau; sag das, wenn es um echte Geräte geht.
Rechenwerte NUR über registrierte Funktionen in "derived": {"name":{"function":"…","args":{…},"output":"…"}} – output nur bei Funktionen mit mehreren Ergebnissen; Argumente {"state":"…"} oder fester Wert. Funktionen (Argumente → Ergebnisse):
electrical.threePhaseCurrent.v1 (powerKw, voltageV, powerFactor → A) · electrical.singlePhaseCurrent.v1 (powerKw, voltageV, powerFactor → A) · electrical.voltageDropPercent.v1 (powerKw, voltageV, powerFactor, lengthM, crossSectionMm2, phases 1|3, conductivity → %) · electrical.voltageDrop.v1 (lengthM, crossSectionMm2, currentA, voltageV → resistance Ω, drop V, percent %, end V, loss W; einphasig, Kupfer) · electrical.ohm.v1 (voltageV, resistanceOhm → current, power) · electrical.powerTriangle.v1 (voltageV, currentA, powerFactor → apparent, active, reactive, angle) · electrical.motor.v1 (outputKw, efficiency, powerFactor, voltageV → input kW, current A) · electrical.resistors.v1 (mode "Reihe"|"Parallel", r1, r2, voltageV → totalR, totalI, u1, u2, i1, i2) · electrical.wireResistance.v1 (material "Kupfer"|"Aluminium", lengthM, crossSectionMm2, tempC → resistance) · electrical.phaseBalance.v1 (w1, ph1 "L1"|"L2"|"L3", … bis w8/ph8 → L1, L2, L3 A, diff A) · energy.heatPump.v1 (heatKwh, cop, priceEurKwh → energy, cost) · energy.cost.v1 (powerW, hoursPerDay, days, priceEurKwh → energy, cost) · energy.battery.v1 (capacityKwh, usablePercent, efficiency, loadKw → energy, runtime h) · energy.flow.v1 (pvKw, loadKw, batteryKw → grid, import, export) · energy.loadProfile.v1 (base [24 Zahlen kW], extraOn, extraKw, startHour, durationH → values, energy, peak, extraEnergy) · lighting.illuminance.v1 (count, lumens, areaM2, utilization, maintenance → lux) · lighting.grid.v1 (widthM, lengthM, cols, rows → count, spacingX, spacingY) · automation.presence.v1 (occupied, lux, threshold, delayMin, elapsedMin → on, level, remaining) · logic.twoWay.v1 (a, b → on) · logic.select.v1 (condition, ifTrue, ifFalse → Wert).
Andere Funktionen gibt es nicht – rechne nichts in Texte hinein; Formeln nur als Text zeigen. Höchstens 100 Bausteine, 64 Zustandswerte, 20 abgeleitete Werte. Beispieldaten und Messwerte nur anzeigen: Keine Bewertung oder Freigabe von Messwerten aus der Ansicht.`;
