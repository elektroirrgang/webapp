// Abnahmetests GenUI (Elio-Entwicklungspaket, tests/abnahmefaelle.yaml) – node tools/test/genui.cjs [bilder-ordner]
// Prüft Validierung, Fachfunktion, Bedienung, Zustand je Block, Speichern/Neuladen, Sicherheit und Textdarstellung im Elio-Fenster.
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path');
const FX=n=>JSON.parse(fs.readFileSync(path.join(__dirname,'genui',n+'.json'),'utf8'));
const block=o=>'```elio-ui\n'+JSON.stringify(o)+'\n```';
const BILD=process.argv[2]; let ok=0, nein=0;
const pruef=(name,wahr,info)=>{ if(wahr){ ok++; console.log('ok   ',name); } else { nein++; console.log('FEHLER',name,info===undefined?'':JSON.stringify(info)); } };
async function senden(page,txt){ await page.fill('#elio-ein',txt); await page.click('[data-elio="senden"]');
  await page.waitForFunction(()=>!document.getElementById('elio-stream')&&!document.querySelector('.elio-lauf'),null,{timeout:20000}).catch(()=>{}); await page.waitForTimeout(400); }
const st=(page,i=0)=>page.evaluate(i=>{ const el=document.querySelectorAll('.gu[data-gu]')[i]; return el&&el._gu?Object.assign({},el._gu.st):null; },i);
(async()=>{
  const bel=FX('01_beleuchtung'), dreh=FX('02_drehstrom'), mat=FX('03_materialliste'), chk=FX('04_pruefcheckliste'), mess=FX('05_messwerte'), licht=FX('06_lichtszenen');
  const antworten=[
    'Hier zum Ausprobieren:\n'+block(dreh)+'\nWerte gelten für eine symmetrische Last.',           // 0 Drehstrom (ganze Nachricht)
    'Zwei Szenen nebeneinander:\n'+block(bel)+'\n'+block(bel),                                      // 1 zweimal dieselbe UI
    'Lichtszenen:\n'+block(licht),                                                                   // 2 Kurzform + Erweiterung
    'Liste:\n'+block(mat)+'\n'+block(chk)+'\n'+block(mess),                                          // 3 Tabelle, Server, Checkliste
    'Kaputt:\n'+block({blockId:'x',initialState:{a:1},derived:{},root:{id:'c',type:'Card',props:{title:'T'},children:[{id:'s',type:'Script',props:{}}]}}), // 4
    '## Überschrift\n\nEin **fetter** Satz.\n\n- Punkt 1\n- Punkt 2',                               // 5 Text ohne UI
    'Script:\n'+block({blockId:'s',initialState:{t:'<img src=x onerror=alert(1)><script>alert(2)</script>'},derived:{},root:{id:'c',type:'Card',props:{title:'<b>T</b>'},children:[{id:'t',type:'Text',props:{value:{state:'t'}}}]}}) // 6
  ];
  const {browser,page,anfragen,fehler}=await T.oeffne({pfad:'/uebersicht/?elio=1',geraet:'pc',theme:'light',claude:antworten,localStorage:{irrgang_demo:'1'}});
  /* --- reine Prüfung und Fachfunktion --- */
  const V=await page.evaluate(([F,dreh,bel])=>{ const P=window.ElioGenUI.pruefen, r={};
    r.fixtures=F.map(f=>P(f).ok);
    const k=JSON.parse(JSON.stringify(bel)); k.parts[1].root.children.push({id:'x',type:'Script',props:{}}); r.unbekannt=P(k);
    const d=JSON.parse(JSON.stringify(bel)); d.parts[1].root.children[0].props.value={state:'unknown'}; r.dangling=P(d);
    const u=JSON.parse(JSON.stringify(bel)); u.parts[1].root.children[1].id='scene'; r.doppelt=P(u);
    const b=JSON.parse(JSON.stringify(bel)); b.parts[1].root.children[4].children[0].props.action.values.brightness=999; r.b999=P(b);
    const n=JSON.parse(JSON.stringify(bel)); n.parts[1].root.children[4].children[0].props.action.values.neu=1; r.undekl=P(n);
    const a=JSON.parse(JSON.stringify(bel)); a.parts[1].root.children[4].children[0].props.action={type:'fetch',url:'https://x'}; r.aktion=P(a);
    const f=JSON.parse(JSON.stringify(dreh)); f.parts[1].derived.currentA.function='eval'; r.fn=P(f);
    const p=JSON.parse('{"blockId":"a","initialState":{"__proto__":1},"derived":{},"root":{"id":"c","type":"Text","props":{"value":"x"}}}'); r.proto=P(p);
    const viel={blockId:'v',initialState:{},derived:{},root:{id:'c',type:'Column',props:{},children:Array.from({length:100},(x,i)=>({id:'t'+i,type:'Text',props:{value:'x'}}))}}; r.viel=P(viel);
    r.json=P('{kaputt'); r.i11=window.ElioGenUI.rechne('electrical.threePhaseCurrent.v1',{powerKw:11,voltageV:400,powerFactor:0.95});
    r.i22=window.ElioGenUI.rechne('electrical.threePhaseCurrent.v1',{powerKw:22,voltageV:400,powerFactor:0.95});
    r.u0=window.ElioGenUI.rechne('electrical.threePhaseCurrent.v1',{powerKw:11,voltageV:0,powerFactor:0.95});
    r.c0=window.ElioGenUI.rechne('electrical.threePhaseCurrent.v1',{powerKw:11,voltageV:400,powerFactor:0});
    return r; },[[bel,dreh,mat,chk,mess,licht],dreh,bel]);
  pruef('render-fixtures: alle 6 Beispiele gültig',V.fixtures.every(Boolean),V.fixtures);
  pruef('unknown-component abgelehnt',!V.unbekannt.ok,V.unbekannt.fehler);
  pruef('dangling-binding abgelehnt',!V.dangling.ok,V.dangling.fehler);
  pruef('duplicate-node abgelehnt',!V.doppelt.ok,V.doppelt.fehler);
  pruef('invalid-state-update 999 abgelehnt',!V.b999.ok,V.b999.fehler);
  pruef('nicht deklarierter Key abgelehnt',!V.undekl.ok,V.undekl.fehler);
  pruef('unknown-action abgelehnt',!V.aktion.ok,V.aktion.fehler);
  pruef('nicht registrierte Funktion abgelehnt',!V.fn.ok,V.fn.fehler);
  pruef('__proto__ als Name abgelehnt',!V.proto.ok,V.proto.fehler);
  pruef('101 Bausteine abgelehnt',!V.viel.ok,V.viel.fehler&&V.viel.fehler[0]);
  pruef('kaputtes JSON abgelehnt',!V.json.ok);
  pruef('current-default 16,71 A',Math.abs(V.i11.wert-16.71)<0.01,V.i11);
  pruef('current-update 33,42 A',Math.abs(V.i22.wert-33.42)<0.01,V.i22);
  pruef('invalid-current U=0 / cosφ=0 → kein Wert',V.u0.wert===null&&V.c0.wert===null,[V.u0,V.c0]);
  /* --- 0: Drehstrom im Chat --- */
  await senden(page,'Drehstrom ausrechnen'); const n0=anfragen.length;
  pruef('Katalog im Systemtext',String(anfragen[0]&&anfragen[0].system||'').includes('INTERAKTIVE ANSICHT')&&String(anfragen[0].system).includes('electrical.threePhaseCurrent.v1'));
  pruef('Text und UI in Reihenfolge',await page.evaluate(()=>{ const b=document.querySelector('.elio-mw.elio .elio-txt'); const h=b?b.innerHTML:''; return h.indexOf('Stromaufnahme')>-1&&h.indexOf('Stromaufnahme')<h.indexOf('gu-card')&&h.indexOf('gu-card')<h.indexOf('symmetrische Last'); }));
  pruef('Metric zeigt 16,71',(await page.textContent('.gu-metric .gu-mz'))==='16,71');
  await page.fill('.gu-zin input','22'); await page.waitForTimeout(100);
  { const z=await page.textContent('.gu-metric .gu-mz'); pruef('nach 22 kW: 33,43 (exakt 33,4255) ohne Modellanfrage',z==='33,43'&&anfragen.length===n0,[z,anfragen.length,n0]); }
  await page.fill('.gu-zin input','5000'); await page.waitForTimeout(100);
  pruef('ungültige Eingabe nicht übernommen',(await st(page)).powerKw===22&&await page.$eval('.gu-zahl',e=>e.classList.contains('falsch')));
  await page.click('.gu-titel'); await page.waitForTimeout(100);
  pruef('Feld springt auf gültigen Wert zurück',(await page.inputValue('.gu-zin input'))==='22');
  await page.click('.gu-segb:has-text("230 V")'); await page.waitForTimeout(100);
  pruef('Auswahl 230 V rechnet neu (58,13)',(await page.textContent('.gu-metric .gu-mz'))==='58,13',await page.textContent('.gu-metric .gu-mz'));
  if(BILD) await T.bild(page,path.join(BILD,'pc-hell-drehstrom.png'));
  /* --- 1: zwei Instanzen --- */
  await senden(page,'Zweimal Licht');
  const g=await page.$$('.elio-mw:last-of-type .gu[data-gu]'); const i0=await page.evaluate(()=>document.querySelectorAll('.gu[data-gu]').length);
  await page.locator('.gu[data-gu]').nth(i0-2).locator('.gu-knopf:has-text("Nacht")').click(); await page.waitForTimeout(100);
  const s1=await st(page,i0-2), s2=await st(page,i0-1);
  pruef('local-scene Nacht',s1.scene==='Nacht'&&s1.brightness===5&&s1.temperature===2200&&s1.active===true,s1);
  pruef('isolated-state zweite Instanz unverändert',s2.scene==='Alltag'&&s2.brightness===65,s2);
  /* --- 2: Lichtszenen --- */
  await senden(page,'Lichtszenen'); const L=await page.evaluate(()=>document.querySelectorAll('.gu[data-gu]').length-1);
  await page.locator('.gu[data-gu]').nth(L).locator('.gu-knopf:has-text("Fernsehen")').click(); await page.waitForTimeout(150);
  pruef('Szene Fernsehen: Spots 2+3 aus',await page.evaluate(L=>{ const el=document.querySelectorAll('.gu[data-gu]')[L]; return [...el.querySelectorAll('.gu-lampe')].map(x=>x.classList.contains('an')).join(); },L)==='true,false,false,true');
  await page.locator('.gu[data-gu]').nth(L).locator('.gu-lampe').nth(1).click(); await page.waitForTimeout(100);
  pruef('Spot 2 antippen schaltet an',(await st(page,L)).spot2===true);
  if(BILD){ await page.locator('.gu[data-gu]').nth(L).locator('.gu-knopf:has-text("Alltag")').click(); await page.waitForTimeout(200); await page.locator('.gu[data-gu]').nth(L).scrollIntoViewIfNeeded(); await T.bild(page,path.join(BILD,'pc-hell-licht.png')); }
  /* --- 3: Tabelle, Serveraktion gesperrt, Checkliste --- */
  await senden(page,'Material'); const netz=[]; page.on('request',r=>{ if(!/localhost:8765|api\.anthropic|graph\.microsoft|login\.microsoft/.test(r.url())) netz.push(r.url()); }); const nA=anfragen.length;
  pruef('Serverknopf sichtbar gesperrt',await page.$eval('.gu-knopf.gesperrt',e=>e.disabled));
  await page.locator('.gu-knopf.gesperrt').click({force:true}).catch(()=>{}); await page.waitForTimeout(200);
  pruef('kein Netzaufruf durch Serverknopf',netz.length===0&&anfragen.length===nA,netz);
  await page.locator('.gu-punkt').first().click(); await page.waitForTimeout(100);
  pruef('Checkliste abhaken',await page.$eval('.gu-punkt',e=>e.classList.contains('an')));
  pruef('Messwerte-Tabelle sichtbar',(await page.$$('.gu-tab')).length>=2);
  /* --- 4: unbekannter Baustein → Hinweis, Text bleibt --- */
  await senden(page,'kaputt');
  pruef('Fallback sichtbar und Text bleibt',await page.evaluate(()=>{ const m=[...document.querySelectorAll('.elio-mw.elio')].pop(); return !!m.querySelector('.gu-fehler')&&m.textContent.includes('Kaputt')&&!m.querySelector('.gu[data-gu]'); }));
  /* --- 5: normaler Text --- */
  await senden(page,'normal');
  pruef('text-regression: Überschrift, fett, Liste',await page.evaluate(()=>{ const m=[...document.querySelectorAll('.elio-mw.elio')].pop(); return !!m.querySelector('b')&&m.querySelectorAll('li').length===2&&!m.querySelector('.gu,.gu-fehler'); }));
  /* --- 6: Script im Text --- */
  let dialog=false; page.on('dialog',d=>{ dialog=true; d.dismiss(); });
  await senden(page,'script');
  pruef('script-in-text nur als Text',await page.evaluate(()=>{ const m=[...document.querySelectorAll('.gu[data-gu]')].pop(); return !m.querySelector('script,img')&&m.querySelector('.gu-text').textContent.includes('<script>')&&m.querySelector('.gu-titel').textContent==='<b>T</b>'; })&&!dialog);
  /* --- reload: Zustand wiederhergestellt --- */
  await page.waitForTimeout(1200); await page.reload(); await page.waitForTimeout(3500); const vorher=anfragen.length;
  await page.evaluate(()=>{ const c=document.querySelector('[data-elio="chat"]'); if(c) c.click(); }); await page.waitForTimeout(800);
  pruef('reload: Drehstrom 230 V / 22 kW wieder da',(await st(page,0))&&(await st(page,0)).powerKw===22&&(await st(page,0)).voltageV===230,await st(page,0));
  pruef('reload: Nacht-Szene wieder da, zweite Instanz unverändert',(await st(page,1)).scene==='Nacht'&&(await st(page,2)).scene==='Alltag');
  pruef('reload: keine Anfrage erneut ausgeführt',anfragen.length===vorher);
  if(BILD){ await page.evaluate(()=>{ const b=document.getElementById('elio-body'); b.scrollTop=0; }); }
  pruef('keine Seitenfehler',fehler.length===0,fehler);
  await browser.close();
  console.log(`\n${ok} ok, ${nein} Fehler`); process.exit(nein?1:0);
})();
