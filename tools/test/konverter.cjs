// Test: Elio-Konverter im Seitenbereich – Umwandlungen im Browser und über Elio – node tools/test/konverter.cjs [bildordner]
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path');
const DIR=path.join(__dirname,'dateien'), BILD=process.argv[2]||'/tmp/claude-0/kv'; fs.mkdirSync(BILD,{recursive:true});
let ok=0, nein=0; const pruef=(n,w,i)=>{ if(w){ ok++; console.log('ok   ',n); } else { nein++; console.log('FEHLER',n,i===undefined?'':JSON.stringify(i).slice(0,600)); } };
/* nachgebildete Claude-API: beim Konverter-Auftrag legt Elio eine Tabelle an */
const claude=(a,nr)=>{ const sys=JSON.stringify(a.system||''), letzte=(a.messages||[]).slice(-1)[0]||{};
  const hatErg=JSON.stringify(letzte.content||'').includes('tool_result');
  const id=(sys.match(/ausgabe_aendern \(id ([a-z0-9]+)\)/)||[])[1];
  if(sys.includes('im Konverter')&&id&&!hatErg) return {stop_reason:'tool_use',content:[{type:'tool_use',id:'t'+nr,name:'ausgabe_aendern',input:{id,zeilen:[['Stromkreis','Riso','Ergebnis'],['Licht EG','250','i. O.']]}}]};
  if(sys.includes('im Konverter')&&!hatErg) return {stop_reason:'tool_use',content:[{type:'tool_use',id:'t'+nr,name:'ausgabe_erstellen',input:{art:'tabelle',titel:'text',zeilen:[['Stromkreis','Riso'],['Licht EG','250']]}}]};
  return {stop_reason:'end_turn',content:[{type:'text',text:'Fertig: Tabelle mit 1 Stromkreis.'}]}; };
(async()=>{ for(const theme of ['light','dark']){
  const {browser,page,anfragen,fehler}=await T.oeffne({pfad:'/uebersicht/?elio=1',theme,claude,localStorage:{irrgang_demo:'1'}});
  const klick=async a=>page.evaluate(a=>{ const b=document.createElement('button'); b.dataset.elio=a; b.hidden=true; document.getElementById('elio-panel').appendChild(b); b.click(); b.remove(); },a);
  /* „/“-Menü: Konverter steht bei den Werkzeugen, „Datei umwandeln“ und „PDF in Tabelle“ sind weg */
  await page.fill('#elio-ein','/'); await page.waitForTimeout(400);
  const sl=await page.evaluate(()=>[...document.querySelectorAll('[data-slash],.elio-sl,.elio-mi')].map(e=>e.innerText.split('\n')[0].trim()).filter(Boolean));
  if(theme==='light'){ const i=sl.indexOf('Konverter'); pruef('/-Menü: Konverter nach Whiteboard, vor Browser',i>0&&sl.indexOf('Whiteboard')===i-1&&sl.indexOf('Browser')>i,sl);
    pruef('/-Menü: „Datei umwandeln“ und „PDF in Tabelle“ weg',!sl.includes('Datei umwandeln')&&!sl.includes('PDF in Tabelle'),sl);
    await page.screenshot({path:BILD+'/slash.png'}); }
  await page.fill('#elio-ein',''); await page.keyboard.press('Escape');
  await klick('konvneu'); await page.waitForTimeout(500);
  pruef(theme+': Reiter Konverter offen',await page.evaluate(()=>!!document.querySelector('#elio-kv .elio-kvdrop')));
  pruef(theme+': Startseite: Datei hierher ziehen, roter Knopf, Formate',await page.evaluate(()=>{ const d=document.querySelector('#elio-kv .elio-kvdrop'); return !!d&&d.innerText.includes('Datei hierher ziehen')&&!!d.querySelector('.elio-kvdbtn')&&d.querySelectorAll('.elio-kvchip').length>=8&&d.innerText.includes('DATANORM'); }));
  if(theme==='light') await page.screenshot({path:BILD+'/leer.png'});
  const wahl=async(name,buffer,mimeType)=>{ const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#elio-kv [data-elio="kvwahl"]')]); await fc.setFiles(Array.isArray(name)?name:{name,mimeType,buffer}); await page.waitForTimeout(300); };
  const menue=async(a,i)=>{ await page.click(`#elio-kv [data-elio="kvmenu"][data-i="${i}"]`); await page.waitForTimeout(150); await page.click(`.elio-dmenu.auf [data-elio="${a}"]`); };
  const datei=n=>({name:n,mimeType:'application/octet-stream',buffer:fs.readFileSync(path.join(DIR,n))});
  const um=async(z,warten=4000)=>{ await page.click(`#elio-kv [data-z="${z}"]`); await page.click('#elio-seite [data-elio="kvlos"]');
    await page.waitForFunction(()=>!document.querySelector('#elio-kv .elio-kvdreh'),null,{timeout:warten}).catch(()=>{}); await page.waitForTimeout(200); };
  const laden=async(i=0)=>{ const [d]=await Promise.all([page.waitForEvent('download',{timeout:8000}),page.click(`#elio-kv [data-elio="kvladen"][data-i="${i}"]`)]); const p=await d.path(); return {name:d.suggestedFilename(),b:fs.readFileSync(p)}; };
  /* Bild: PNG → JPG, PNG → PDF (im Browser) */
  const png=Buffer.from(await page.evaluate(()=>{ const c=document.createElement('canvas'); c.width=320; c.height=200; const x=c.getContext('2d'); x.fillStyle='#4F46E5'; x.fillRect(20,20,280,160); return c.toDataURL('image/png').split(',')[1]; }),'base64');
  await wahl('foto.png',png,'image/png');
  const ziele=await page.$$eval('#elio-kv .elio-kvzb',b=>b.map(x=>x.dataset.z)); pruef(theme+': Ziele für PNG ohne PNG',ziele.includes('jpg')&&ziele.includes('pdf')&&!ziele.includes('png'),ziele);
  await um('jpg'); let d=await laden(0); pruef(theme+': PNG → JPG',d.name==='foto.jpg'&&d.b[0]===0xFF&&d.b[1]===0xD8,{name:d.name,len:d.b.length});
  await um('pdf'); d=await laden(0); pruef(theme+': PNG → PDF',d.name==='foto.pdf'&&d.b.slice(0,5).toString()==='%PDF-'&&d.b.includes('/DCTDecode'),{name:d.name});
  if(theme==='light') fs.writeFileSync(BILD+'/foto.pdf',d.b);
  /* CSV → JSON, CSV → Excel */
  await wahl('liste.csv',Buffer.from('Stromkreis;Riso\nLicht EG;250\nSteckdosen;180\n'),'text/csv');
  await um('json'); d=await laden(0); let j=null; try{ j=JSON.parse(d.b.toString()); }catch(e){}
  pruef(theme+': CSV → JSON',d.name==='liste.json'&&j&&j.length===2&&j[0].Stromkreis==='Licht EG',d.b.toString().slice(0,200));
  await um('xlsx',8000); d=await laden(0); pruef(theme+': CSV → Excel',d.name==='liste.xlsx'&&d.b[0]===0x50&&d.b[1]===0x4B,{name:d.name,len:d.b.length});
  /* Markdown → HTML ohne fremde Skripte, HTML → Markdown */
  await wahl('notiz.md',Buffer.from('# Prüfung\n\n- Licht EG **i. O.**\n- Steckdosen\n'),'text/markdown');
  await um('html'); d=await laden(0); pruef(theme+': Markdown → HTML',d.name==='notiz.html'&&/<h1[^>]*>Prüfung<\/h1>/.test(d.b.toString())&&d.b.toString().includes('<li'),d.b.toString().slice(0,300));
  await wahl('seite.html',Buffer.from('<h2>Titel</h2><p onclick="x()">Hallo <b>Welt</b></p><script>window.__boese=1</script><img src=x onerror="window.__boese=2">'),'text/html');
  await um('md'); d=await laden(0); pruef(theme+': HTML → Markdown',d.b.toString().includes('## Titel')&&d.b.toString().includes('Hallo **Welt**')&&!d.b.toString().includes('script'),d.b.toString());
  await um('doc'); d=await laden(0); pruef(theme+': HTML → echtes Word (.docx) ohne Skript',d.name==='seite.docx'&&d.b[0]===0x50&&d.b[1]===0x4B&&d.b.includes('word/document.xml')&&!d.b.includes('<script')&&!d.b.includes('onerror'),{name:d.name});
  pruef(theme+': fremdes Skript lief nicht',await page.evaluate(()=>window.__boese===undefined));
  /* PDF → Text (im Browser) */
  await wahl('text.pdf',fs.readFileSync(path.join(DIR,'text.pdf')),'application/pdf');
  await um('txt',8000); d=await laden(0); pruef(theme+': PDF → Text',d.name==='text.txt'&&d.b.toString().includes('Isolationswiderstand Licht EG'),d.b.toString().slice(0,200));
  /* PDF → Excel: geht im Hintergrund an Elio – nichts im Chat, Ergebnis im Konverter */
  const vorher=anfragen.length, chatVorher=await page.$$eval('.elio-mw',x=>x.length); await um('xlsx',8000); await page.waitForTimeout(800);
  const a=anfragen[vorher]||{}, u=(a.messages||[])[0]||{};
  pruef(theme+': PDF → Excel geht mit der Datei an Elio',JSON.stringify(a.system||'').includes('im Konverter')&&(u.content||[]).some(c=>c.type==='document'),{sys:String(a.system||'').slice(0,200)});
  pruef(theme+': nichts im Chat',await page.$$eval('.elio-mw',x=>x.length)===chatVorher);
  const st=await page.evaluate(()=>({erste:(document.querySelector('#elio-kv .elio-kve b')||{}).textContent}));
  pruef(theme+': Elios Tabelle steht als text.xlsx im Konverter, Konverter bleibt vorne',st.erste==='text.xlsx'&&await page.evaluate(()=>!!document.getElementById('elio-kv')),st);
  d=await laden(0); pruef(theme+': Elios Ergebnis lädt als Excel',d.name==='text.xlsx'&&d.b[0]===0x50,{name:d.name});
  /* Elio fragen: ändert genau diese Datei */
  await menue('kvfrag',0); await page.fill('#elio-kvfi','Spalte Ergebnis dazu'); await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
  d=await laden(0);
  pruef(theme+': Elio fragen ändert die Datei',await page.evaluate(()=>(document.querySelector('#elio-kv .elio-kve small')||{}).textContent||'').then(t=>t.includes('geändert')),await page.evaluate(()=>document.querySelector('#elio-kv .elio-kve').innerText));
  /* Zum Chat hinzufügen: Karte im Chat */
  await menue('kvchat',0); await page.waitForTimeout(600);
  pruef(theme+': Zum Chat hinzufügen zeigt die Karte im Chat',await page.evaluate(()=>[...document.querySelectorAll('.elio-auskarte')].some(k=>k.innerText.includes('text'))));
  /* Datei aus dem Browser (Text) als Anhang in den Chat */
  const i2=await page.evaluate(()=>[...document.querySelectorAll('#elio-kv .elio-kve')].findIndex(k=>k.innerText.includes('text.txt')));
  await menue('kvchat',i2); await page.waitForTimeout(800);
  pruef(theme+': Datei hängt im Eingabefeld',await page.evaluate(()=>[...document.querySelectorAll('#elio-files .elio-file')].some(f=>f.innerText.includes('text.txt'))));
  /* Ansehen ohne Herunterladen: Text im Datei-Reiter, JPG im Bild-Reiter, Word als Ansicht */
  const zumKonverter=async()=>{ await page.click('#elio-seite .elio-re[title="Konverter"]'); await page.waitForTimeout(300); };
  const ans=async(n,sel)=>{ await zumKonverter(); const j=await page.evaluate(n=>[...document.querySelectorAll('#elio-kv .elio-kve')].findIndex(k=>k.querySelector('b').textContent===n),n);
    if(j<0) return 'fehlt'; await menue('kvauf',j); await page.waitForTimeout(900); return page.evaluate(sel=>{ const e=document.querySelector(sel); return e?e.innerText||e.tagName:null; },sel); };
  const at=await ans('text.txt','#elio-seite .elio-dpre'); pruef(theme+': Ansehen: Text direkt im Seitenbereich',String(at).includes('Isolationswiderstand'),at);
  const aj=await ans('foto.jpg','#elio-seite .elio-rbild img, #elio-seite img'); pruef(theme+': Ansehen: JPG als Bild',aj==='IMG',aj);
  const ap=await ans('foto.pdf','#elio-seite .elio-rpdf canvas.pv-seite'); pruef(theme+': Ansehen: PDF in unserem Viewer, nicht im Browser-Viewer',ap==='CANVAS'&&await page.evaluate(()=>!document.querySelector('#elio-seite iframe[src^="blob:"]')),ap);
  const aw=await ans('seite.docx','#elio-seite .elio-sinhalt'); pruef(theme+': Ansehen: Word-Datei als Ansicht',String(aw).includes('Titel'),aw);
  await zumKonverter();
  /* Alle herunterladen (unter der Liste), dann Liste über „⋮ → Aus der Liste nehmen“ leeren */
  { const [dl]=await Promise.all([page.waitForEvent('download',{timeout:15000}),page.click('#elio-kv [data-elio="kvalle"]')]); const zb=fs.readFileSync(await dl.path());
    pruef(theme+': Alle herunterladen gibt eine ZIP',dl.suggestedFilename()==='Konverter.zip'&&zb[0]===0x50&&zb.includes('text.xlsx')&&zb.includes('foto.jpg'),{name:dl.suggestedFilename(),len:zb.length});
    while(await page.$('#elio-kv [data-elio="kvmenu"]')){ await menue('kvweg',0); await page.waitForTimeout(120); }
    pruef(theme+': Liste leer',await page.$$eval('#elio-kv .elio-kve',x=>x.length)===0); }
  /* Neue Formate ohne KI (1.97.404): GAEB → Excel, DATANORM → CSV, Word → PDF wie in Word, ODT → .docx, iPhone-Foto → JPG */
  { const k0=anfragen.length;
    await wahl([datei('lv.x83')]); await um('xlsx',8000); d=await laden(0); pruef(theme+': GAEB → Excel',d.name==='lv.xlsx'&&d.b[0]===0x50,{name:d.name});
    await wahl([datei('DATANORM.001')]); await um('csv'); d=await laden(0); pruef(theme+': DATANORM → CSV',d.name==='DATANORM.csv'&&d.b.toString().includes('1234567;Schutzkontaktsteckdose UP reinweiss;Stk;4,59'),d.b.toString().slice(0,300));
    await wahl([datei('angebot.odt')]); await um('doc',8000); d=await laden(0); pruef(theme+': OpenOffice → .docx',d.name==='angebot.docx'&&d.b.includes('w:tbl'),{name:d.name});
    await wahl([datei('angebot.docx')]); await um('pdf',8000); pruef(theme+': Word → PDF wie in Word (Drucken)',await page.evaluate(()=>{ const e=document.querySelector('#elio-kv .elio-kve'); return !!e&&e.innerText.includes('angebot.pdf')&&e.innerText.includes('wie in Word'); }));
    await wahl([datei('foto.heic')]); await um('jpg',15000); d=await laden(0); pruef(theme+': iPhone-Foto → JPG',d.name==='foto.jpg'&&d.b[0]===0xFF&&d.b[1]===0xD8,{name:d.name,len:d.b.length});
    pruef(theme+': alles ohne KI',anfragen.length===k0,anfragen.length-k0); }
  /* Mehrere PDFs und Bilder → eine PDF, dann wieder in Einzelseiten aufteilen */
  { await wahl([datei('text.pdf'),datei('foto.heic'),{name:'foto.png',mimeType:'image/png',buffer:png}]);
    pruef(theme+': drei Dateien, Ziel nur PDF',await page.evaluate(()=>document.querySelectorAll('#elio-kv .elio-kvliste .elio-kvd').length===3&&[...document.querySelectorAll('#elio-kv .elio-kvzb')].map(b=>b.dataset.z).join()==='pdf'&&document.querySelector('[data-elio="kvlos"]').innerText.includes('Zu einer PDF zusammenfügen')));
    if(theme==='light') await page.screenshot({path:BILD+'/mehrere.png'});
    await um('pdf',15000); d=await laden(0); const info=await page.evaluate(()=>(document.querySelector('#elio-kv .elio-kve small')||{}).textContent||'');
    pruef(theme+': zusammengefügt zu einer PDF mit 3 Seiten',d.b.slice(0,5).toString()==='%PDF-'&&info.includes('3 Seiten aus 3 Dateien'),{name:d.name,info});
    await wahl([{name:'drei.pdf',mimeType:'application/pdf',buffer:d.b}]); await um('seiten',15000); d=await laden(0);
    pruef(theme+': Einzelseiten als ZIP',d.b[0]===0x50&&d.b.includes('drei – Seite 3.pdf')&&!d.b.includes('drei – Seite 4.pdf'),{name:d.name}); }
  await page.evaluate(()=>{ const s=document.querySelector('#elio-kv'); if(s) s.scrollTop=0; });
  await page.screenshot({path:BILD+`/konverter-${theme}.png`});
  pruef(theme+': keine Seitenfehler',fehler.length===0,fehler);
  await browser.close(); }
  console.log(`\n${ok} ok, ${nein} Fehler`); process.exit(nein?1:0); })();
