// Abnahmetest der Entwicklerseite „Datei-Symbole“ (Labor in der Übersicht, src/dateisymbole.js)
// node tools/test/dateisymbole.cjs [bilder-ordner]
// KNX-Symbol und -Farbe ändern, Hell/Dunkel prüfen, neu laden, exportieren, alles zurücksetzen, wieder importieren.
// Excel bleibt Bestand, Elio im Chat bleibt unverändert, Import nimmt kein fremdes SVG an.
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path'), os=require('os');
const ORD=process.argv[2]||''; let ok=0, nok=0;
const pr=(b,t)=>{ if(b){ ok++; console.log('ok  ',t); } else { nok++; console.log('FEHLER',t); } };
const nav=async(page,v)=>{ await page.evaluate(v=>{ const b=document.createElement('button'); b.dataset.act='nav:'+v; b.style.display='none'; document.body.appendChild(b); b.click(); b.remove(); },v); await page.waitForTimeout(600); };
const bild=async(page,n,el)=>{ if(!ORD) return; fs.mkdirSync(ORD,{recursive:true}); await page.mouse.move(1,1); await page.waitForTimeout(250); if(el) await page.locator(el).first().screenshot({path:path.join(ORD,n+'.png')}); else await page.screenshot({path:path.join(ORD,n+'.png')}); };
const lum=h=>{ const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; };
const kon=(a,b)=>{ const x=lum(a),y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
const entwurf=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dsym_entwurf')||'null'));
(async()=>{
  const {browser,page,fehler,kontext}=await T.oeffne({pfad:'/uebersicht/',theme:'light'});
  await nav(page,'labor'); pr(await page.locator('[data-act="nav:dsym"]').count()===1,'Labor zeigt „Datei-Symbole“');
  await nav(page,'dsym'); await bild(page,'01_start');
  // Startbeispiel
  let d=await entwurf(page);
  pr(d&&d.gruppen.knx&&d.gruppen.knx.icon==='knx-bus'&&d.gruppen.knx.farbe.basis==='#84CC16','Startbeispiel: KNX eigener Bus in Limettengrün');
  pr(!d.gruppen.tab&&!d.gruppen.cad&&!Object.keys(d.endungen).length,'Excel und CAD bleiben Bestand (sattgrün, petrol)');
  const zeilen=await page.locator('.dsy-z[data-such]').count(); pr(zeilen>=85,`Liste hat ${zeilen} Endungen`);
  pr(await page.locator('.dsy-z[data-id="knxproj"] .dsy-st.liest').count()===1&&await page.locator('.dsy-z[data-id="dwg"] .dsy-st.symbol').count()===1,'lesbar und nur Symbol getrennt gekennzeichnet');
  pr(await page.locator('.dsy-z[data-id="mp4"] .dsy-sp').nth(1).locator('svg').count()===1,'ZIP-Symbol für .mp4 vorhanden');
  // Suche
  await page.fill('#dsyQ','x83'); await page.waitForTimeout(200);
  pr(await page.locator('.dsy-z[data-such]:visible').count()===1,'Suche „x83“ findet genau eine Endung'); await bild(page,'02_suche');
  await page.fill('#dsyQ',''); await page.waitForTimeout(200);
  // KNX-Symbol ändern (Raster)
  await page.click('.dsy-gk[data-id="knx"]'); await page.click('[data-act="dsySymbol"]'); await page.waitForTimeout(300);
  pr(await page.locator('#dlg .dsy-mk svg').count()>=20,'Symbol-Auswahl zeigt die Motive als Raster'); await bild(page,'03_symbolwahl');
  await page.click('#dlg .dsy-mk[data-id="database"]'); await page.waitForTimeout(300);
  // KNX-Farbe ändern
  const hex=page.locator('.dsy-ed .dsy-hex[data-k="basis"]'); await hex.fill('#65A30D'); await hex.press('Enter'); await page.waitForTimeout(400);
  d=await entwurf(page); const w=d.gruppen.knx.farbe.w;
  pr(d.gruppen.knx.icon==='database'&&d.gruppen.knx.farbe.basis==='#65A30D','KNX: Symbol und Grundfarbe geändert');
  pr(kon(w.hs,w.hk)>=4.5&&kon(w.ds,w.dk)>=4.5,`Automatik: Hell ${kon(w.hs,w.hk).toFixed(2)}:1, Dunkel ${kon(w.ds,w.dk).toFixed(2)}:1`);
  const ps=await page.evaluate(()=>[...document.querySelectorAll('.dsy-ed .dsy-m')].map(m=>({kl:m.className,bg:getComputedStyle(m).backgroundColor,fic:getComputedStyle(m.querySelector('.elio-bfile .fic')).color})));
  pr(ps.length===2&&ps[0].kl.includes('hell')&&ps[1].kl.includes('dunkel')&&ps[0].bg!==ps[1].bg&&ps[0].fic!==ps[1].fic,'Hell und Dunkel nebeneinander, Symbolfarbe je Modus');
  await bild(page,'04_knx_hell_dunkel','.dsy-ed');
  // Manueller Wert unter dem Ziel → Hinweis; Grundfarbe ändern überschreibt ihn nicht; Automatik wiederherstellen
  const hk=page.locator('.dsy-ed .dsy-hex[data-k="hs"]'); await hk.fill('#D9F99D'); await hk.press('Enter'); await page.waitForTimeout(300);
  pr(await page.locator('.dsy-hinw').count()>=1,'Hinweis bei manuellem Wert unter 4,5:1'); await bild(page,'05_hinweis','.dsy-ed');
  const b2=page.locator('.dsy-ed .dsy-hex[data-k="basis"]'); await b2.fill('#4D7C0F'); await b2.press('Enter'); await page.waitForTimeout(300);
  d=await entwurf(page); pr(d.gruppen.knx.farbe.w.hs==='#D9F99D'&&d.gruppen.knx.farbe.m.hs===true,'manueller Wert bleibt bei neuer Grundfarbe');
  await page.click('[data-act="dsyAuto"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(!d.gruppen.knx.farbe.m.hs&&d.gruppen.knx.farbe.w.hs!=='#D9F99D'&&kon(d.gruppen.knx.farbe.w.hs,d.gruppen.knx.farbe.w.hk)>=4.5,'Automatik wiederherstellen');
  // Einzelne Endung überschreiben und zurück
  await page.click('.dsy-z[data-id="x83"]'); await page.click('[data-act="dsySymbol"]'); await page.click('#dlg .dsy-mk[data-id="table"]'); await page.waitForTimeout(300);
  d=await entwurf(page); pr(d.endungen.x83&&d.endungen.x83.icon==='table'&&!d.gruppen.gaeb,'.x83 einzeln überschrieben, Gruppe GAEB unberührt');
  await page.click('[data-act="dsyWieGruppe"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.x83,'.x83 wieder wie die Gruppe');
  const vorher=JSON.stringify((await entwurf(page)).gruppen);
  // Neu laden
  await page.reload(); await page.waitForTimeout(3500); await nav(page,'dsym');
  d=await entwurf(page); pr(JSON.stringify(d.gruppen)===vorher,'Entwurf nach Neuladen erhalten');
  pr(await page.locator('.dsy-z[data-id="xlsx"] .dsy-aw small').innerText()==='Bestand','Excel bleibt Bestand');
  // Export
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('[data-act="dsyExport"]')]);
  const datei=path.join(os.tmpdir(),'dsym_export.json'); await dl.saveAs(datei); const ex=JSON.parse(fs.readFileSync(datei,'utf8'));
  pr(dl.suggestedFilename()==='Elio-Dateisymbole-Entwurf.json'&&ex.format==='elio-dateisymbole','Export als JSON');
  const zk=ex.zuordnung.knxproj; pr(zk.icon==='database'&&zk.farbe.basis==='#4D7C0F'&&['hellSymbol','hellKachel','dunkelSymbol','dunkelKachel'].every(k=>/^#[0-9A-F]{6}$/.test(zk.farbe[k])),'Export: Zuordnung, Symbol-ID und vier Farbwerte');
  pr(ex.zuordnung.xlsx.farbe==='bestand'&&ex.zuordnung.xlsx.icon==='bestand-sheet','Export: Excel ist Bestand');
  // Alles auf Bestand, dann Import
  await page.click('[data-act="dsyAllesBestand"]'); await page.click('#dlg [data-act="dsyAllesBestandOk"]'); await page.waitForTimeout(300);
  d=await entwurf(page); pr(!Object.keys(d.gruppen).length&&!Object.keys(d.endungen).length,'Alles auf Bestand');
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc.setFiles(datei); await page.waitForTimeout(600);
  d=await entwurf(page); pr(JSON.stringify(d.gruppen)===vorher,'Import stellt den Entwurf wieder her'); await bild(page,'06_import');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // Import mit fremdem Inhalt
  const boese={format:'elio-dateisymbole',version:1,gruppen:{knx:{icon:'<svg onload=alert(1)>',farbe:{basis:'#12345'}},hacker:{icon:'file'}},endungen:{exe:{icon:'file'},pdf:{icon:'bestand-x',farbe:{basis:'#DC4242',hellSymbol:'red'}}}};
  const bd=path.join(os.tmpdir(),'dsym_boese.json'); fs.writeFileSync(bd,JSON.stringify(boese));
  const [fc2]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc2.setFiles(bd); await page.waitForTimeout(600);
  d=await entwurf(page); const txt=JSON.stringify(d);
  pr(!txt.includes('<svg')&&!d.gruppen.hacker&&!d.endungen.exe&&!(d.gruppen.knx&&d.gruppen.knx.icon)&&d.endungen.pdf&&!d.endungen.pdf.icon&&d.endungen.pdf.farbe.basis==='#DC4242'&&!d.endungen.pdf.farbe.m.hs,'Import lehnt unbekannte IDs, Endungen und Farben ab');
  pr(await page.locator('#dlg .dsy-fehl li').count()>=5,'Import nennt, was nicht übernommen wurde'); await bild(page,'07_import_abgelehnt');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // wieder den guten Stand
  const [fc3]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc3.setFiles(datei); await page.waitForTimeout(600); await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // Dunkel
  const dun=await T.oeffne({pfad:'/uebersicht/',theme:'dark',browser});
  await dun.page.evaluate(s=>localStorage.setItem('dsym_entwurf',s),JSON.stringify(await entwurf(page))); await nav(dun.page,'dsym'); await dun.page.click('.dsy-gk[data-id="knx"]');
  await bild(dun.page,'08_dunkel');
  // Elio im Chat bleibt unverändert (Bestand), obwohl der Entwurf KNX ändert
  const elio=await T.oeffne({pfad:'/uebersicht/?elio=1',theme:'light',browser,localStorage:{dsym_entwurf:JSON.stringify(await entwurf(page))}});
  const karten=await elio.page.evaluate(async()=>{ const dt=new DataTransfer(); dt.items.add(new File(['x'],'Projekt.knxproj')); dt.items.add(new File(['x'],'Messwerte.xlsx'));
    document.getElementById('elio-panel').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));
    await new Promise(r=>setTimeout(r,2500)); document.querySelectorAll('#elio-dlg,#elio-dscrim').forEach(x=>x.remove());
    const B=ElioDateiBestand(), tmp=document.createElement('span'); tmp.innerHTML=B.glyphen.sheet; return {fmap:{knx:B.fmap.knxproj,xlsx:B.fmap.xlsx},karten:[...document.querySelectorAll('.elio-file')].map(k=>({n:k.textContent.trim(),c:getComputedStyle(k.querySelector('.fic')).color,svg:k.querySelector('.fic').innerHTML===tmp.innerHTML}))}; });
  pr(karten.fmap.knx.glyph==='sheet'&&karten.fmap.knx.farbe==='#0E9488'&&karten.fmap.xlsx.farbe==='#15A34A','Elio-Zuordnung unverändert (KNX petrol-Tabelle, Excel grün)');
  pr(karten.karten.length===2&&karten.karten.every(k=>k.svg)&&karten.karten.some(k=>k.c==='rgb(14, 148, 136)')&&karten.karten.some(k=>k.c==='rgb(21, 163, 74)'),'Chat-Karten zeigen weiter den Bestand');
  // Handy
  const hdy=await T.oeffne({pfad:'/uebersicht/',theme:'light',geraet:'iphone',browser,localStorage:{dsym_entwurf:JSON.stringify(await entwurf(page))}});
  await nav(hdy.page,'dsym'); await bild(hdy.page,'09_iphone'); const breit=await hdy.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1); pr(breit,'Handy: kein seitliches Scrollen');
  pr(!fehler.length&&!dun.fehler.length&&!hdy.fehler.length,'keine Seitenfehler');
  console.log(`\n${ok} ok, ${nok} Fehler`); await browser.close(); process.exit(nok?1:0);
})();
