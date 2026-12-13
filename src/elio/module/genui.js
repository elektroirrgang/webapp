  /* ===== GenUI: interaktive Ansichten im Chat (Max 13.12.2026, Entwicklungspaket „Elio GenUI“) =====
     Elio beschreibt eine Oberfläche deklarativ als JSON in einem Block ```elio-ui – nie als Code. Die App prüft die Beschreibung
     (Aufbau, Grenzen, Bezüge), zeichnet sie nur aus registrierten Bausteinen und hält den Zustand je Block lokal (gespeichert mit dem Chat).
     Ungültige Beschreibung → sichtbarer Hinweis statt Oberfläche, der übrige Text bleibt. Fachwerte rechnen nur registrierte Funktionen.
     Serveraktionen gibt es (noch) nicht – solche Knöpfe sind sichtbar gesperrt. Doku: docs/elio-genui.md */
  const GU_KEY=/^(?!__proto__$|constructor$|prototype$)[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
  const GU_MAX={knoten:100,tiefe:12,state:64,derived:20,zeilen:100,bytes:131072,teile:8,args:20,werte:64};
  /* Registrierte Fachfunktionen (versioniert, ohne Nebenwirkungen). Ungültige Eingaben → null (Anzeige „nicht berechenbar“). */
  const GU_FN={
    "electrical.threePhaseCurrent.v1":{args:["powerKw","voltageV","powerFactor"],
      f:a=>(a.voltageV>0&&a.powerFactor>0&&a.powerFactor<=1&&a.powerKw>=0)?a.powerKw*1000/(Math.sqrt(3)*a.voltageV*a.powerFactor):null},
    "electrical.singlePhaseCurrent.v1":{args:["powerKw","voltageV","powerFactor"],
      f:a=>(a.voltageV>0&&a.powerFactor>0&&a.powerFactor<=1&&a.powerKw>=0)?a.powerKw*1000/(a.voltageV*a.powerFactor):null},
    /* Spannungsfall in % ohne Blindanteil der Leitung: 1~ ΔU = 2·l·I·cosφ/(κ·A), 3~ ΔU = √3·l·I·cosφ/(κ·A) */
    "electrical.voltageDropPercent.v1":{args:["powerKw","voltageV","powerFactor","lengthM","crossSectionMm2","phases","conductivity"],
      f:a=>{ if(!(a.voltageV>0&&a.powerFactor>0&&a.powerFactor<=1&&a.powerKw>=0&&a.lengthM>=0&&a.crossSectionMm2>0&&a.conductivity>0)||(a.phases!==1&&a.phases!==3)) return null;
        const I=a.phases===3?a.powerKw*1000/(Math.sqrt(3)*a.voltageV*a.powerFactor):a.powerKw*1000/(a.voltageV*a.powerFactor);
        const dU=(a.phases===3?Math.sqrt(3):2)*a.lengthM*I*a.powerFactor/(a.conductivity*a.crossSectionMm2); return dU/a.voltageV*100; }}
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
    LightScenes:{p:{room:["txt",1],stateKey:["key",1],lights:["ls",1],scenes:["ls",1],editable:["bool",0],note:["txt",0]}},
    Button:{p:{label:["txt",1],action:["akt",1]}},
    Table:{p:{columns:["cols",1],rows:["rows",1]}},
    Checklist:{p:{items:["items",1]}}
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
      if(!guObj(d)||Object.keys(d).some(x=>x!=="function"&&x!=="args")){ F.push("derived „"+k+"“: nur function und args"); return; }
      const fn=GU_FN[d.function]; if(!fn){ F.push("Funktion „"+String(d.function)+"“ ist nicht registriert"); return; }
      if(!guObj(d.args)||Object.keys(d.args).length>GU_MAX.args){ F.push("derived „"+k+"“: args fehlt"); return; }
      fn.args.forEach(a=>{ if(!(a in d.args)) F.push("derived „"+k+"“: Argument „"+a+"“ fehlt"); });
      Object.entries(d.args).forEach(([a,v])=>{ if(!fn.args.includes(a)) F.push("derived „"+k+"“: unbekanntes Argument „"+a+"“");
        else if(guObj(v)){ if(Object.keys(v).length!==1||!("state" in v)) F.push("derived „"+k+"“: Argument nur als Zahl oder {state}"); else if(!(v.state in st)) F.push("derived „"+k+"“: Zustand „"+v.state+"“ fehlt"); else if(typeof st[v.state]!=="number") F.push("derived „"+k+"“: „"+v.state+"“ ist keine Zahl"); }
        else if(typeof v!=="number"||!isFinite(v)) F.push("derived „"+k+"“: Argument „"+a+"“ ist keine Zahl"); }); });
    /* Bausteinbaum */
    const ids=new Set(), grenzen={}, optionen={}, typen={}, intern={}; let n=0;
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
        else if(art==="akt") guPruefAkt(v,w,st,dv,F,bind); });
      /* Bezüge der Eingaben + Grenzen für spätere Änderungen */
      if(x.type==="Slider"||x.type==="NumberInput"){ zust(p.stateKey,"number",wo);
        if(typeof p.min==="number"&&typeof p.max==="number"){ if(!(p.min<p.max)) F.push(wo+": min muss kleiner als max sein");
          const g=grenzen[p.stateKey]=grenzen[p.stateKey]||{min:-Infinity,max:Infinity}; g.min=Math.max(g.min,p.min); g.max=Math.min(g.max,p.max); } }
      if(x.type==="Select"||x.type==="Tabs"){ zust(p.stateKey,null,wo); if(Array.isArray(p.options)){ const L=p.options.map(o=>o&&o.value);
        optionen[p.stateKey]=optionen[p.stateKey]?optionen[p.stateKey].filter(v=>L.some(w=>guGleich(v,w))):L; } }
      if(x.type==="Toggle"||x.type==="Lamp") zust(p.stateKey,"boolean",wo);
      if(x.type==="LightScenes") guPruefLS(x,wo,st,F,zust,grenzen,optionen,intern);
      if(T.k){ if(!Array.isArray(x.children)||!x.children.length||x.children.length>100) F.push(wo+": children 1 bis 100"); else x.children.forEach(c=>knoten(c,tiefe+1)); } };
    knoten(t.root,1);
    /* Werte je Szene und Leuchte (LightScenes) sind eigene Zustandswerte – geprüft, gespeichert und begrenzt wie alle anderen */
    const spec={blockId:t.blockId,initialState:Object.assign({},st,intern),derived:dv,root:t.root,grenzen,optionen};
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
  function guPruefAkt(a,w,st,dv,F,bind){ if(!guObj(a)) return F.push(w+": Aktion fehlt");
    if(a.type==="setState"){ if(Object.keys(a).some(k=>k!=="type"&&k!=="values")||!guObj(a.values)) return F.push(w+": setState braucht values");
      const k=Object.keys(a.values); if(k.length>GU_MAX.werte) F.push(w+": zu viele Werte");
      k.forEach(x=>{ if(!GU_KEY.test(x)||!(x in st)) F.push(w+": Zustand „"+x+"“ gibt es nicht"); else if(!guSkalar(a.values[x])) F.push(w+": „"+x+"“ ist kein einfacher Wert"); }); }
    else if(a.type==="copy"){ if(Object.keys(a).some(k=>k!=="type"&&k!=="values")||!guObj(a.values)) return F.push(w+": copy braucht values");
      Object.entries(a.values).forEach(([k,b])=>{ if(!GU_KEY.test(k)) F.push(w+": ungültiger Name „"+k+"“"); bind(b,w); }); }
    else if(a.type==="server"){ if(Object.keys(a).some(k=>!["type","handler","requiresConfirmation","input"].includes(k))||!GU_KEY.test(String(a.handler||""))||typeof a.requiresConfirmation!=="boolean"||!guObj(a.input)) return F.push(w+": server braucht handler, requiresConfirmation, input");
      Object.entries(a.input).forEach(([k,b])=>{ if(!GU_KEY.test(k)) F.push(w+": ungültiger Name „"+k+"“"); bind(b,w); }); }
    else F.push(w+": Aktion „"+String(a.type)+"“ ist nicht registriert"); }
  /* Ein Zustand (ganz oder die geänderten Werte „nur“) gegen Typ, Grenzen und Auswahl prüfen → Fehlertext oder "" */
  function guWertFehler(spec,neu,nur){ const st=spec.initialState;
    for(const k of Object.keys(nur||neu)){ if(!Object.prototype.hasOwnProperty.call(st,k)) return "„"+k+"“ ist nicht vorgesehen";
      const v=neu[k], a=st[k]; if(!guSkalar(v)) return "„"+k+"“ ist kein einfacher Wert";
      if(a!==null&&v!==null&&typeof v!==typeof a) return "„"+k+"“ hat den falschen Typ";
      const g=spec.grenzen[k]; if(g&&typeof v==="number"&&(v<g.min-1e-9||v>g.max+1e-9)) return "„"+k+"“ = "+guZahl(v)+" liegt außerhalb "+guZahl(g.min)+" – "+guZahl(g.max);
      const o=spec.optionen[k]; if(o&&!o.some(w=>guGleich(w,v))) return "„"+k+"“ ist keine der Auswahlmöglichkeiten"; }
    return ""; }
  function guAbgeleitet(spec,st){ const D={}; Object.entries(spec.derived).forEach(([k,d])=>{ const fn=GU_FN[d.function], A={};
      Object.entries(d.args).forEach(([a,v])=>{ A[a]=guObj(v)?st[v.state]:v; });
      let r=null; try{ r=fn.f(A); }catch(e){ r=null; } D[k]=(typeof r==="number"&&isFinite(r))?r:null; }); return D; }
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
        case "Table": return `<div class="gu-tabw" data-n="${id}"><table class="gu-tab"><thead><tr>${p.columns.map(c=>`<th>${e(c.label)}</th>`).join("")}</tr></thead><tbody>${p.rows.map(r=>`<tr>${p.columns.map(c=>`<td>${e(guFmt(Object.prototype.hasOwnProperty.call(r,c.key)?r[c.key]:null))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        case "Checklist": return `<div class="gu-liste" data-n="${id}">${p.items.map(it=>`<button type="button" class="gu-punkt${st[it.stateKey]?" an":""}" data-k="${e(it.stateKey)}" role="checkbox" aria-checked="${!!st[it.stateKey]}"><i></i><span>${e(it.label)}</span></button>`).join("")}</div>`;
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
    el.querySelectorAll('.gu-knopf[data-akt="set"]').forEach(x=>{ const v=knot[x.dataset.n].props.action.values; x.classList.toggle("an",Object.keys(v).every(k=>guGleich(st[k],v[k]))); }); }
  function guLSSzene(node,st){ const p=node.props; return p.scenes.find(s=>s.id===st[p.stateKey])||p.scenes[0]; }
  function guLSSync(x,node,st){ const p=node.props, sc=guLSSzene(node,st);
    x.querySelectorAll(".gu-ls-chip").forEach(c=>{ const an=p.scenes[+c.dataset.i]===sc; c.classList.toggle("an",an); c.setAttribute("aria-selected",an); });
    x.querySelector(".gu-ls-titel").textContent=sc.label+" – "+p.room;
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
      else if(x.closest(".gu-zin")){ const v=Number(String(x.value).replace(/\s/g,"").replace(",",".")), ok=x.value.trim()!==""&&isFinite(v)&&v>=+x.dataset.min&&v<=+x.dataset.max;
        x.closest(".gu-zahl").classList.toggle("falsch",!ok); if(ok){ el._gu.st[x.dataset.k]!==v&&guSetze(el,{[x.dataset.k]:v}); } } });
    document.addEventListener("focusout",ev=>{ const x=ev.target; if(x.closest&&x.closest(".gu-zin")){ const el=block(x); if(el) setTimeout(()=>guSync(el),0); } });
    document.addEventListener("keydown",ev=>{ const x=ev.target; if(ev.key==="Enter"&&x.closest&&x.closest(".gu-zin")) x.blur(); if(ev.key==="Escape") guMenuZu(); });
    document.addEventListener("click",ev=>{ const t=ev.target; if(!(t.closest&&t.closest(".gu-menu,.gu-mknopf"))) guMenuZu();
      const el=block(t); if(!el) return; const G=el._gu, knot=guKnoten(G.spec);
      const zb=t.closest(".gu-zb"); if(zb){ const inp=zb.parentNode.querySelector("input"), k=inp.dataset.k, s=+inp.dataset.step, v=Math.round((G.st[k]+(+zb.dataset.schritt)*s)/s)*s;
        guSetze(el,{[k]:Math.min(+inp.dataset.max,Math.max(+inp.dataset.min,+v.toFixed(10)))}); return; }
      const seg=t.closest(".gu-segb"); if(seg){ const o=knot[seg.closest("[data-n]").dataset.n].props.options[+seg.dataset.i]; guSetze(el,{[seg.dataset.k]:o.value}); return; }
      const mk=t.closest(".gu-mknopf"); if(mk){ guMenuAuf(el,mk); return; }
      const mi=t.closest(".gu-mi"); if(mi){ const o=knot[mi.dataset.n].props.options[+mi.dataset.i]; guMenuZu(); guSetze(el,{[mi.dataset.k]:o.value}); return; }
      const ch=t.closest(".gu-ls-chip"); if(ch){ const node=knot[ch.closest(".gu-ls").dataset.n]; guSetze(el,{[node.props.stateKey]:node.props.scenes[+ch.dataset.i].id}); return; }
      const lk=t.closest(".gu-ls.frei .gu-ls-kopf"); if(lk){ const r=lk.parentNode.querySelector(".gu-ls-regler"); if(r){ r.hidden=!r.hidden; lk.parentNode.classList.toggle("offen",!r.hidden); } return; }
      const lsp=t.closest(".gu-ls.frei .gu-ls-spot"); if(lsp){ const node=knot[lsp.closest(".gu-ls").dataset.n], sc=guLSSzene(node,G.st), k=guLSKey(node.id,sc.id,lsp.dataset.li,"l"), v=G.st[k];
        if(v>0) lsp.dataset.vorher=v; guSetze(el,{[k]:v>0?0:(+lsp.dataset.vorher||50)}); return; }
      const sw=t.closest(".gu-toggle,.gu-punkt,.gu-lampe"); if(sw){ guSetze(el,{[sw.dataset.k]:!G.st[sw.dataset.k]}); return; }
      const kn=t.closest(".gu-knopf"); if(kn&&!kn.disabled){ const a=knot[kn.dataset.n].props.action;
        if(a.type==="setState") guSetze(el,a.values);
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
  window.ElioGenUI=Object.freeze({pruefen:x=>{ const r=guPruefen(x); return {ok:r.ok,fehler:r.fehler||[]}; },rechne:(name,args)=>{ const f=GU_FN[name]; if(!f) return {fehler:"nicht registriert"}; const r=f.f(args); return (typeof r==="number"&&isFinite(r))?{wert:r}:{wert:null}; },funktionen:()=>Object.keys(GU_FN),bausteine:()=>Object.keys(GU_TYP)});
  const ELIO_GU_REGEL=`\n\nINTERAKTIVE ANSICHT: Du kannst nach einem kurzen Satz Text eine Ansicht als Block \`\`\`elio-ui mit genau einem JSON-Objekt setzen (gültiges JSON, kein Code, keine Kommentare). Entscheide nach der Absicht des Mitarbeiters:
- Vorschlag oder Festlegung („leg fest“, „was schlägst du vor“, „plan mir“, „mach mir Szenen“): zeig das Ergebnis zum Ansehen – KEINE Regler, keine Eingabefelder, keine Schalter. Zwischen Varianten umschalten (z. B. Szenen-Chips) ist in Ordnung. Lichtszenen: LightScenes ohne editable. Kennwerte als Metric oder Table.
- Selbst ausprobieren („ich will selbst einstellen“, „zum Rumprobieren“, „Rechner“, „was wäre, wenn“): dann Regler und Eingaben; Lichtszenen: LightScenes mit "editable":true (je Leuchte Helligkeit und Farbtemperatur einstellbar).
- Unklar: Vorschlag ohne Regler; biete im Text in einem Satz an, ihn zum Ausprobieren zu öffnen.
- Einfache Frage, Erklärung oder eine einzelne Rechnung: keine Ansicht (Text bzw. Rechenkarte).
Lichtszenen immer so (Leuchten mit echtem Namen; short = kurze Beschriftung der Kachel; level 0 = aus; kelvin 2000–6500):
{"blockId":"sz-licht","initialState":{"szene":"alltag"},"derived":{},"root":{"id":"szenen","type":"LightScenes","props":{"room":"Schlafzimmer","stateKey":"szene","lights":[{"id":"f1","name":"SZ – Fenster 1.1","short":"1.1"},{"id":"e1","name":"SZ – Ecke 1","short":"Ecke 1"}],"scenes":[{"id":"alltag","label":"Alltag","lights":{"f1":{"level":50,"kelvin":3000},"e1":{"level":60,"kelvin":3000}}},{"id":"nacht","label":"Nacht","lights":{"f1":{"level":0},"e1":{"level":3,"kelvin":2700}}}],"note":"Vorschlag – zum Vergleichen die Szenen antippen."}}}
Weitere Bausteine (props genau so, alle genannten Pflicht außer „opt.“): Card {title} + children · Row {} + children (nebeneinander) · Column {} + children · Text {value} · Metric {label, value, unit, decimals 0–6} · Table {columns:[{key,label}], rows:[{…}]} · Checklist {items:[{label, stateKey ja/nein}]} · Button {label, action} · und nur zum Ausprobieren: NumberInput {label, stateKey, min, max, step, unit} · Slider {label, stateKey, min, max, step, unit} · Select {label, stateKey, options:[{label,value}]} · Tabs {label, stateKey, options} · Toggle {label, stateKey ja/nein}. LightScenes {room, stateKey, lights, scenes, editable opt., note opt.} steht allein oder in einer Card.
Jeder Baustein: {"id","type","props"} (+ "children" bei Card/Row/Column), ids eindeutig. value: fester Wert oder {"state":"name"} oder {"derived":"name"}. Jeder stateKey muss in initialState stehen (Zahl für Slider/NumberInput, true/false für Toggle/Checklist, Text für LightScenes = id einer Szene; Startwert innerhalb min–max bzw. eine der options).
Aktionen: {"type":"setState","values":{…}} (nur vorhandene Namen, gültige Werte) · {"type":"copy","values":{"name":{"state":"…"}}}. Andere Aktionen gibt es nicht – die Ansicht speichert und schaltet nichts, sie ist eine Vorschau; sag das, wenn es um echte Geräte geht.
Rechenwerte nur über registrierte Funktionen in "derived": {"name":{"function":"…","args":{…}}}, Argumente {"state":"…"} oder Zahl: electrical.threePhaseCurrent.v1 (powerKw, voltageV, powerFactor → A), electrical.singlePhaseCurrent.v1 (powerKw, voltageV, powerFactor → A), electrical.voltageDropPercent.v1 (powerKw, voltageV, powerFactor, lengthM, crossSectionMm2, phases 1|3, conductivity z. B. 56 → %, ohne Blindanteil). Andere Funktionen gibt es nicht. Höchstens 100 Bausteine, 64 Zustandswerte. Keine Bewertung oder Freigabe von Messwerten aus der Ansicht.`;
