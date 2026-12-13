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
  pr(d&&d.endungen.knxproj&&d.endungen.knxproj.icon==='knx-bus'&&d.endungen.knxproj.farbe.basis==='#84CC16','Startbeispiel: KNX eigener Bus in Limettengrün');
  pr(!d.endungen.xlsx&&!d.endungen.dwg&&Object.keys(d.endungen).length===1,'Excel und CAD bleiben Bestand (sattgrün, petrol)');
  const zeilen=await page.locator('.dsy-z[data-such]').count(); pr(zeilen>=85,`Liste hat ${zeilen} Endungen`);
  pr(await page.locator('.dsy-z[data-id="knxproj"] .dsy-st.liest').count()===1&&await page.locator('.dsy-z[data-id="dwg"] .dsy-st.symbol').count()===1,'lesbar und nur Symbol getrennt gekennzeichnet');
  pr(await page.locator('.dsy-z[data-id="mp4"] .dsy-sp').nth(1).locator('svg').count()===1,'ZIP-Symbol für .mp4 vorhanden');
  // Suche
  await page.fill('#dsyQ','x83'); await page.waitForTimeout(200);
  pr(await page.locator('.dsy-z[data-such]:visible').count()===1,'Suche „x83“ findet genau eine Endung'); await bild(page,'02_suche');
  await page.fill('#dsyQ',''); await page.waitForTimeout(200);
  // KNX-Symbol ändern (Raster)
  await page.click('.dsy-z[data-id="knxproj"]'); await page.waitForTimeout(300);
  pr(await page.locator('.vp .vp-griff').count()===1&&await page.locator('.vp .dsy-mk svg').count()>=20,'Seitenbereich rechts (wie Aufträge) mit Motiv-Raster'); await bild(page,'03_seitenbereich');
  await page.click('.vp .dsy-mk[data-id="database"]'); await page.waitForTimeout(300);
  // KNX-Farbe ändern
  const hex=page.locator('.vp .dsy-hex[data-k="basis"]'); await hex.fill('#65A30D'); await hex.press('Enter'); await page.waitForTimeout(400);
  d=await entwurf(page); const w=d.endungen.knxproj.farbe.w;
  pr(d.endungen.knxproj.icon==='database'&&d.endungen.knxproj.farbe.basis==='#65A30D','KNX: Symbol und Grundfarbe geändert');
  pr(kon(w.hs,w.hk)>=4.5&&kon(w.ds,w.dk)>=4.5,`Automatik: Hell ${kon(w.hs,w.hk).toFixed(2)}:1, Dunkel ${kon(w.ds,w.dk).toFixed(2)}:1`);
  const ps=await page.evaluate(()=>[...document.querySelectorAll('.vp .dsy-m')].map(m=>({kl:m.className,bg:getComputedStyle(m).backgroundColor,fic:getComputedStyle(m.querySelector('.elio-bfile .fic')).color})));
  pr(ps.length===2&&ps[0].kl.includes('hell')&&ps[1].kl.includes('dunkel')&&ps[0].bg!==ps[1].bg&&ps[0].fic!==ps[1].fic,'Hell und Dunkel nebeneinander, Symbolfarbe je Modus');
  await bild(page,'04_knx_hell_dunkel','.vp');
  // Manueller Wert unter dem Ziel → Hinweis; Grundfarbe ändern überschreibt ihn nicht; Automatik wiederherstellen
  const hk=page.locator('.vp .dsy-hex[data-k="hs"]'); await hk.fill('#D9F99D'); await hk.press('Enter'); await page.waitForTimeout(300);
  pr(await page.locator('.dsy-hinw').count()>=1,'Hinweis bei manuellem Wert unter 4,5:1'); await bild(page,'05_hinweis','.vp');
  const b2=page.locator('.vp .dsy-hex[data-k="basis"]'); await b2.fill('#4D7C0F'); await b2.press('Enter'); await page.waitForTimeout(300);
  d=await entwurf(page); pr(d.endungen.knxproj.farbe.w.hs==='#D9F99D'&&d.endungen.knxproj.farbe.m.hs===true,'manueller Wert bleibt bei neuer Grundfarbe');
  await page.click('[data-act="dsyAuto"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(!d.endungen.knxproj.farbe.m.hs&&d.endungen.knxproj.farbe.w.hs!=='#D9F99D'&&kon(d.endungen.knxproj.farbe.w.hs,d.endungen.knxproj.farbe.w.hk)>=4.5,'Automatik wiederherstellen');
  // Einzelne Endung überschreiben und zurück
  await page.click('.dsy-z[data-id="x83"]'); await page.waitForTimeout(300); await page.click('.vp .dsy-mk[data-id="table"]'); await page.waitForTimeout(300);
  d=await entwurf(page); pr(d.endungen.x83&&d.endungen.x83.icon==='table'&&!d.endungen.x84,'.x83 einzeln geändert, .x84 unberührt');
  await page.click('.vp [data-act="dsyAndere"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(d.endungen.x84&&d.endungen.x84.icon==='table'&&d.endungen.p86&&d.endungen.p86.icon==='table','„Für alle in GAEB“ überträgt auf die anderen');
  await page.click('#toast button'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.x84&&d.endungen.x83,'Rückgängig');
  await page.click('.dsy-z[data-id="xlsx"]'); await page.waitForTimeout(300); await page.click('.vp [data-act="dsyZip"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(d.endungen.xlsx&&d.endungen.xlsx.icon==='file-spreadsheet'&&!d.endungen.xlsx.farbe,'Nur das Symbol aus dem ZIP, Farbe bleibt');
  await page.click('.vp [data-act="dsyZipFarbe"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(d.endungen.xlsx.farbe&&d.endungen.xlsx.farbe.basis==='#218653'&&await page.locator('.dsy-z[data-id="xlsx"] .dsy-aw small').innerText()==='ZIP','Farbe dazu aus dem ZIP – Entwurf „ZIP“');
  await page.click('.vp [data-act="dsyBestSymbol"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.xlsx.icon&&d.endungen.xlsx.farbe,'Symbol wie Bestand, Farbe bleibt');
  await page.click('.vp [data-act="dsyBestand"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.xlsx,'Excel wieder Bestand');
  await page.click('.vp [data-act="dsyZipFarbe"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(d.endungen.xlsx&&!d.endungen.xlsx.icon&&d.endungen.xlsx.farbe.basis==='#218653','Nur die Farbe aus dem ZIP übernommen, Symbol bleibt');
  await page.click('.vp [data-act="dsyBestFarbe"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.xlsx,'Farbe wieder wie Bestand');
  // Farbe 1:1 / Automatik, Feinschliff, Paket für ChatGPT (Max 13.12.2026)
  await page.click('.dsy-z[data-id="html"]'); await page.waitForTimeout(300); await page.click('.vp [data-act="dsyZipFarbe"]'); await page.waitForTimeout(300);
  await page.click('.vp [data-act="dsyModus"][data-v="1zu1"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(d.endungen.html.farbe.modus==='1zu1'&&d.endungen.html.farbe.w.hs==='#E46B30'&&d.endungen.html.farbe.w.ds==='#E46B30'&&await page.locator('.vp .dsy-hinw').count()>=1,'1:1 übernimmt die ZIP-Farbe unverändert, Hinweis auf Kontrast');
  await page.click('.vp [data-act="dsyModus"][data-v="auto"]'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(d.endungen.html.farbe.modus==='auto'&&d.endungen.html.farbe.w.hs!=='#E46B30'&&kon(d.endungen.html.farbe.w.hs,d.endungen.html.farbe.w.hk)>=4.5,'Automatik macht es lesbar');
  await page.click('.vp [data-act="dsyEcke"][data-v="2"]'); await page.click('.vp [data-act="dsyLinie"][data-v="1.9"]'); await page.waitForTimeout(300);
  pr(await page.evaluate(()=>{ const s=document.querySelector('.vp .dsy-mk[data-id="file-text"] svg'); return s.getAttribute('stroke-width')==='1.9'&&s.innerHTML.includes('a2 2 0 0 1 -2 2'); }),'Feinschliff: Ecken und Linienstärke wirken auf die ZIP-Symbole');
  const [zp]=await Promise.all([page.waitForEvent('download'),page.click('[data-act="dsyChatGpt"]')]); const zd=path.join(os.tmpdir(),'dsym_chatgpt.zip'); await zp.saveAs(zd);
  const zl=require('child_process').execFileSync('python3',['-c','import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); print(z.testzip() is None, len([n for n in z.namelist() if n.endswith(".svg")]), "Auftrag für ChatGPT.txt" in z.namelist(), "stroke-width=\\"1.9\\"" in z.read("symbole/Textseite.svg").decode())',zd]).toString().trim();
  pr(zp.suggestedFilename()==='Elio-Symbole ChatGPT.zip'&&/^True 2\d True True$/.test(zl),`Paket für ChatGPT: gültiges ZIP mit SVGs und Auftrag (${zl})`);
  const [fz]=await Promise.all([page.waitForEvent('filechooser'),page.click('.vp [data-act="dsyHochladen"]')]); await fz.setFiles(zd); await page.waitForTimeout(800); d=await entwurf(page);
  const n1=Object.keys(d.eigene).length; const [fz2]=await Promise.all([page.waitForEvent('filechooser'),page.click('.vp [data-act="dsyHochladen"]')]); await fz2.setFiles(zd); await page.waitForTimeout(800); d=await entwurf(page);
  pr(n1>=20&&Object.keys(d.eigene).length===n1&&Object.values(d.eigene).some(m=>m.name==='Textseite'),`ZIP zurück hochladen: ${n1} Symbole, zweites Mal ersetzt statt verdoppelt`);
  await page.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('dsym_entwurf')); s.eigene={}; s.stil={}; delete s.endungen.html; localStorage.setItem('dsym_entwurf',JSON.stringify(s)); }); await page.reload(); await page.waitForTimeout(3500); await nav(page,'dsym');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // Mehrfachauswahl wie im Datei-Explorer
  await page.click('.dsy-gr[data-gr="mail"] [data-act="dsyGruppeWahl"]'); await page.click('.dsy-z[data-id="vcf"]',{modifiers:['Control']}); await page.waitForTimeout(300);
  pr(await page.locator('.dsy-z.an').count()===3&&/3 Dateitypen/.test(await page.locator('.vp .vp-t b').innerText()),'Gruppe auswählen + Strg-Klick: 3 Dateitypen im Seitenbereich');
  const hx=page.locator('.vp .dsy-hex[data-k="basis"]'); await hx.fill('#7C3AED'); await hx.press('Enter'); await page.waitForTimeout(300); d=await entwurf(page);
  pr(['eml','msg','vcf'].every(x=>d.endungen[x]&&d.endungen[x].farbe.basis==='#7C3AED')&&!d.endungen.ics,'Farbe für alle drei gesetzt, .ics unberührt');
  await page.click('.vp .dsy-mk[data-id="mail"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(['eml','msg','vcf'].every(x=>d.endungen[x].icon==='mail'),'Symbol für alle drei gesetzt');
  await page.click('.dsy-z[data-id="ics"]',{modifiers:['Shift']}); await page.waitForTimeout(300); pr(await page.locator('.dsy-z.an').count()>=2,'Umschalt-Klick wählt Bereich');
  await page.click('.dsy-gr[data-gr="mail"] [data-act="dsyGruppeWahl"]'); await page.click('.dsy-z[data-id="vcf"]',{modifiers:['Control']}); await page.waitForTimeout(300);
  await page.click('.vp [data-act="dsyBestand"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.eml&&!d.endungen.msg&&!d.endungen.vcf,'Auswahl auf Bestand');
  pr(await page.evaluate(()=>{ const s=document.querySelector('.dsy-such').getBoundingClientRect().top; document.getElementById('dsyRes').scrollTop=99999; return Math.abs(document.querySelector('.dsy-such').getBoundingClientRect().top-s)<1&&!!document.querySelector('#dsyRes [data-act="dsyExport"]'); }),'Suche bleibt oben, Knöpfe ganz unten');
  await page.click('.dsy-z[data-id="x83"]'); await page.waitForTimeout(300);
  await page.click('.vp [data-act="dsyBestand"]'); await page.waitForTimeout(300); d=await entwurf(page); pr(!d.endungen.x83,'.x83 wieder Bestand');
  // Breite ziehen
  const g=await page.locator('.vp .vp-griff').boundingBox(); await page.mouse.move(g.x+4,g.y+300); await page.mouse.down(); await page.mouse.move(g.x-200,g.y+300,{steps:5}); await page.mouse.up(); await page.waitForTimeout(200);
  const bw=await page.evaluate(()=>document.querySelector('.vp').getBoundingClientRect().width); pr(bw>600,`Seitenbereich in der Breite ziehbar (${Math.round(bw)} px)`);
  await page.click('.vp [data-act="dsyZu"]'); await page.waitForTimeout(300); pr(await page.locator('.vp').count()===0,'Seitenbereich schließt');
  const vorher=JSON.stringify((await entwurf(page)).endungen);
  // Neu laden
  await page.reload(); await page.waitForTimeout(3500); await nav(page,'dsym');
  d=await entwurf(page); pr(JSON.stringify(d.endungen)===vorher,'Entwurf nach Neuladen erhalten');
  pr(await page.locator('.dsy-z[data-id="xlsx"] .dsy-aw small').innerText()==='Bestand','Excel bleibt Bestand');
  // Export
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('[data-act="dsyExport"]')]);
  const datei=path.join(os.tmpdir(),'dsym_export.json'); await dl.saveAs(datei); const ex=JSON.parse(fs.readFileSync(datei,'utf8'));
  pr(dl.suggestedFilename()==='Elio-Dateisymbole-Entwurf.json'&&ex.format==='elio-dateisymbole','Export als JSON');
  const zk=ex.zuordnung.knxproj; pr(zk.icon==='database'&&zk.farbe.basis==='#4D7C0F'&&['hellSymbol','hellKachel','dunkelSymbol','dunkelKachel'].every(k=>/^#[0-9A-F]{6}$/.test(zk.farbe[k])),'Export: Zuordnung, Symbol-ID und vier Farbwerte');
  pr(ex.zuordnung.xlsx.farbe==='bestand'&&ex.zuordnung.xlsx.icon==='bestand-z_file_spreadsheet','Export: Excel ist Bestand');
  // Alles auf Bestand, dann Import
  await page.click('[data-act="dsyAllesBestand"]'); await page.click('#dlg [data-act="dsyAllesBestandOk"]'); await page.waitForTimeout(300);
  d=await entwurf(page); pr(!Object.keys(d.endungen).length,'Alles auf Bestand');
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc.setFiles(datei); await page.waitForTimeout(600);
  d=await entwurf(page); pr(JSON.stringify(d.endungen)===vorher,'Import stellt den Entwurf wieder her'); await bild(page,'06_import');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // Import mit fremdem Inhalt
  const boese={format:'elio-dateisymbole',version:1,gruppen:{knx:{icon:'<svg onload=alert(1)>',farbe:{basis:'#12345'}},hacker:{icon:'file'}},endungen:{exe:{icon:'file'},pdf:{icon:'bestand-x',farbe:{basis:'#DC4242',hellSymbol:'red'}}}};
  const bd=path.join(os.tmpdir(),'dsym_boese.json'); fs.writeFileSync(bd,JSON.stringify(boese));
  const [fc2]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc2.setFiles(bd); await page.waitForTimeout(600);
  d=await entwurf(page); const txt=JSON.stringify(d);
  pr(!txt.includes('<svg')&&!d.endungen.exe&&!(d.endungen.knxproj&&d.endungen.knxproj.icon)&&d.endungen.pdf&&!d.endungen.pdf.icon&&d.endungen.pdf.farbe.basis==='#DC4242'&&!d.endungen.pdf.farbe.m.hs,'Import lehnt unbekannte IDs, Endungen und Farben ab');
  pr(await page.locator('#dlg .dsy-fehl li').count()>=5,'Import nennt, was nicht übernommen wurde'); await bild(page,'07_import_abgelehnt');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // wieder den guten Stand
  const [fc3]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc3.setFiles(datei); await page.waitForTimeout(600); await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // Eigenes SVG hochladen: nur Formen, alles andere fällt weg
  const svgDatei=path.join(os.tmpdir(),'Mein KNX.svg');
  fs.writeFileSync(svgDatei,`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" onload="alert(1)" fill="#ff0000"><style>path{fill:red}</style><script>alert(2)</script><text x="2" y="10">KNX</text><foreignObject><div>x</div></foreignObject><image href="https://boese.example/x.png"/><a href="javascript:alert(3)"><path d="M1 1h5"/></a><g transform="translate(1 1)" class="x"><path d="M4 4h16v16H4z" style="fill:#00ff00;stroke:blue" onclick="alert(4)"/><circle cx="12" cy="12" r="3" fill="none" stroke="#000" stroke-width="1.7"/></g><path d="M2 2 L 3 3 url(javascript:x)"/></svg>`);
  await page.click('.dsy-z[data-id="knxproj"]'); await page.waitForTimeout(300);
  const [fu]=await Promise.all([page.waitForEvent('filechooser'),page.click('.vp [data-act="dsyHochladen"]')]); await fu.setFiles(svgDatei); await page.waitForTimeout(600);
  d=await entwurf(page); const eid=Object.keys(d.eigene||{})[0], em=eid&&d.eigene[eid], ein=em?JSON.stringify(em):'';
  pr(eid&&d.endungen.knxproj.icon===eid&&em.name==='Mein KNX','SVG hochgeladen und für KNX übernommen');
  pr(!/script|onload|onclick|alert|text|foreign|image|href|style|class|ff0000|00ff00|blue/i.test(ein)&&/<g transform="translate\(1 1\)"><path d="M4 4h16v16H4z" fill="currentColor" stroke="currentColor"\/><circle/.test(em.inner)&&!em.inner.includes('M2 2'),'Nur geprüfte Formen übernommen, Farben werden Symbolfarbe');
  pr(await page.locator(`.dsy-z[data-id="knxproj"] .dsy-aw svg circle`).count()===1,'Eigenes Symbol in der Liste');
  await bild(page,'11_eigene','.vp');
  const [vl]=await Promise.all([page.waitForEvent('download'),page.click('.vp [data-act="dsyVorlage"]')]);
  const vd=path.join(os.tmpdir(),'vorlage.svg'); await vl.saveAs(vd); pr(vl.suggestedFilename()==='Elio-Symbol-Vorlage.svg'&&fs.readFileSync(vd,'utf8').includes('viewBox="0 0 24 24"'),'Vorlage herunterladbar');
  await page.reload(); await page.waitForTimeout(3500); await nav(page,'dsym'); d=await entwurf(page); pr(d.eigene&&d.eigene[eid]&&d.endungen.knxproj.icon===eid,'Eigenes Symbol nach Neuladen da');
  const [dl2]=await Promise.all([page.waitForEvent('download'),page.click('[data-act="dsyExport"]')]); const d2=path.join(os.tmpdir(),'dsym_export2.json'); await dl2.saveAs(d2); const ex2=JSON.parse(fs.readFileSync(d2,'utf8'));
  pr(ex2.eigene&&ex2.eigene[eid]&&ex2.eigene[eid].svg.startsWith('<svg')&&ex2.zuordnung.knxproj.icon===eid,'Export enthält das eigene Symbol als SVG');
  ex2.eigene[eid].svg=ex2.eigene[eid].svg.replace('</svg>','<script>alert(5)</script><path d="M1 1" onmouseover="x()"/></svg>'); ex2.eigene['eigen-boese1']={name:'<img src=x onerror=alert(1)>',svg:'<html><script>alert(6)</script></html>'};
  fs.writeFileSync(d2,JSON.stringify(ex2));
  await page.click('[data-act="dsyAllesBestand"]'); await page.click('#dlg [data-act="dsyAllesBestandOk"]'); await page.waitForTimeout(300);
  await page.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('dsym_entwurf')); s.eigene={}; localStorage.setItem('dsym_entwurf',JSON.stringify(s)); }); await page.reload(); await page.waitForTimeout(3500); await nav(page,'dsym');
  const [fc4]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc4.setFiles(d2); await page.waitForTimeout(600);
  d=await entwurf(page); const t2=JSON.stringify(d.eigene);
  pr(d.eigene[eid]&&!/script|onmouseover|alert|onerror/.test(t2)&&!d.eigene['eigen-boese1']&&d.endungen.knxproj.icon===eid,'Import prüft eigene SVG neu, Schadcode fällt weg');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // SVG mit eigener Hintergrundkachel (wie aus dem Symbol-ZIP): Kachel fällt weg, Motiv bleibt sichtbar
  await page.click('.dsy-z[data-id="knxproj"]'); await page.waitForTimeout(300);
  const [fk]=await Promise.all([page.waitForEvent('filechooser'),page.click('.vp [data-act="dsyHochladen"]')]); await fk.setFiles(path.join(__dirname,'dateien','knx-projektstapel.svg')); await page.waitForTimeout(600);
  d=await entwurf(page); const kid=d.endungen.knxproj.icon, km=d.eigene[kid]||{};
  pr(kid!==eid&&km.inner&&!km.inner.includes('<rect')&&(km.inner.match(/<path/g)||[]).length===3&&/Hintergrundkachel entfernt/.test(await page.locator('#toast').innerText()),'Hintergrundkachel im SVG entfernt, drei Pfade bleiben');
  await page.click(`.vp [data-act="dsyEigenWeg"][data-id="${kid}"]`); await page.waitForTimeout(300);
  // Entfernen
  await page.click('.dsy-z[data-id="knxproj"]'); await page.waitForTimeout(300); await page.click(`.vp [data-act="dsyEigenWeg"][data-id="${eid}"]`); await page.waitForTimeout(400);
  d=await entwurf(page); pr(!d.eigene[eid]&&!(d.endungen.knxproj&&d.endungen.knxproj.icon===eid),'Eigenes Symbol entfernt, KNX fällt zurück');
  await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  const [fc5]=await Promise.all([page.waitForEvent('filechooser'),page.click('[data-act="dsyImport"]')]); await fc5.setFiles(datei); await page.waitForTimeout(600); await page.click('#dlg [data-act="cancel"]').catch(()=>{});
  // Dunkel
  const dun=await T.oeffne({pfad:'/uebersicht/',theme:'dark',browser});
  await dun.page.evaluate(s=>localStorage.setItem('dsym_entwurf',s),JSON.stringify(await entwurf(page))); await nav(dun.page,'dsym'); await dun.page.click('.dsy-z[data-id="knxproj"]');
  await bild(dun.page,'08_dunkel');
  // Elio im Chat bleibt unverändert (Bestand), obwohl der Entwurf KNX ändert
  const elio=await T.oeffne({pfad:'/uebersicht/?elio=1',theme:'light',browser,localStorage:{dsym_entwurf:JSON.stringify(await entwurf(page))}});
  const karten=await elio.page.evaluate(async()=>{ const dt=new DataTransfer(); dt.items.add(new File(['x'],'Projekt.knxproj')); dt.items.add(new File(['x'],'Messwerte.xlsx'));
    document.getElementById('elio-panel').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));
    await new Promise(r=>setTimeout(r,2500)); document.querySelectorAll('#elio-dlg,#elio-dscrim').forEach(x=>x.remove());
    const B=ElioDateiBestand(), g=s=>{ const x=document.createElement('span'); x.innerHTML=s; return x.innerHTML; }; return {fmap:{knx:B.fmap.knxproj,xlsx:B.fmap.xlsx},karten:[...document.querySelectorAll('.elio-file')].map(k=>({n:k.textContent.trim(),c:getComputedStyle(k.querySelector('.fic')).color,svg:k.querySelector('.fic').innerHTML===g(B.glyphen[/knxproj/.test(k.textContent)?'e_knx_projektstapel':'z_file_spreadsheet'])}))}; });
  pr(karten.fmap.knx.glyph==='e_knx_projektstapel'&&karten.fmap.knx.farbe==='#16A34A'&&karten.fmap.xlsx.glyph==='z_file_spreadsheet'&&karten.fmap.xlsx.farbe==='#218653','Elio-Zuordnung = übernommener Stand (KNX-Projektstapel grün, Excel ZIP-Tabellenseite), Entwurf ändert sie nicht');
  pr(karten.karten.length===2&&karten.karten.every(k=>k.svg)&&karten.karten.some(k=>k.c==='rgb(22, 163, 74)')&&karten.karten.some(k=>k.c==='rgb(33, 134, 83)'),'Chat-Karten zeigen den übernommenen Stand');
  // Handy
  const hdy=await T.oeffne({pfad:'/uebersicht/',theme:'light',geraet:'iphone',browser,localStorage:{dsym_entwurf:JSON.stringify(await entwurf(page))}});
  await nav(hdy.page,'dsym'); await bild(hdy.page,'09_iphone'); const breit=await hdy.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1); pr(breit,'Handy: kein seitliches Scrollen');
  pr(!fehler.length&&!dun.fehler.length&&!hdy.fehler.length,'keine Seitenfehler');
  console.log(`\n${ok} ok, ${nok} Fehler`); await browser.close(); process.exit(nok?1:0);
})();
