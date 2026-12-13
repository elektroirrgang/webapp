// Test: Elio-Konverter im Seitenbereich – Umwandlungen im Browser und über Elio – node tools/test/konverter.cjs [bildordner]
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path');
const DIR=path.join(__dirname,'dateien'), BILD=process.argv[2]||'/tmp/claude-0/kv'; fs.mkdirSync(BILD,{recursive:true});
let ok=0, nein=0; const pruef=(n,w,i)=>{ if(w){ ok++; console.log('ok   ',n); } else { nein++; console.log('FEHLER',n,i===undefined?'':JSON.stringify(i).slice(0,600)); } };
/* nachgebildete Claude-API: beim Konverter-Auftrag legt Elio eine Tabelle an */
const claude=(a,nr)=>{ const sys=JSON.stringify(a.system||''), letzte=(a.messages||[]).slice(-1)[0]||{};
  const hatErg=JSON.stringify(letzte.content||'').includes('tool_result');
  if(sys.includes('KONVERTER:')&&!hatErg) return {stop_reason:'tool_use',content:[{type:'tool_use',id:'t'+nr,name:'ausgabe_erstellen',input:{art:'tabelle',titel:'text',zeilen:[['Stromkreis','Riso'],['Licht EG','250']]}}]};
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
  if(theme==='light') await page.screenshot({path:BILD+'/leer.png'});
  const wahl=async(name,buffer,mimeType)=>{ const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#elio-kv [data-elio="kvwahl"]')]); await fc.setFiles({name,mimeType,buffer}); await page.waitForTimeout(300); };
  const um=async(z,warten=4000)=>{ await page.click(`#elio-kv [data-z="${z}"]`); await page.click('#elio-kv [data-elio="kvlos"]');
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
  await um('doc'); d=await laden(0); pruef(theme+': HTML → Word ohne Skript',d.name==='seite.doc'&&!d.b.toString().includes('<script')&&!d.b.toString().includes('onerror'),d.b.toString().slice(0,400));
  pruef(theme+': fremdes Skript lief nicht',await page.evaluate(()=>window.__boese===undefined));
  /* PDF → Text (im Browser) */
  await wahl('text.pdf',fs.readFileSync(path.join(DIR,'text.pdf')),'application/pdf');
  await um('txt',8000); d=await laden(0); pruef(theme+': PDF → Text',d.name==='text.txt'&&d.b.toString().includes('Isolationswiderstand Licht EG'),d.b.toString().slice(0,200));
  /* PDF → Excel: geht an Elio, Ergebnis kommt in den Konverter (nicht als offener Reiter) */
  const vorher=anfragen.length; await um('xlsx',8000); await page.waitForTimeout(800);
  const a=anfragen[vorher]||{}, u=(a.messages||[]).slice(-1)[0]||{};
  pruef(theme+': PDF → Excel geht mit der Datei an Elio',JSON.stringify(a.system||'').includes('KONVERTER:')&&(u.content||[]).some(c=>c.type==='document'),{sys:!!a.system});
  const st=await page.evaluate(()=>({erste:(document.querySelector('#elio-kv .elio-kve b')||{}).textContent,reiter:(ELIO_TEST=>[...document.querySelectorAll('.elio-re')].map(r=>r.innerText.trim()))()}));
  pruef(theme+': Elios Tabelle steht als text.xlsx im Konverter, Konverter bleibt vorne',st.erste==='text.xlsx'&&await page.evaluate(()=>!!document.getElementById('elio-kv')),st);
  d=await laden(0); pruef(theme+': Elios Ergebnis lädt als Excel',d.name==='text.xlsx'&&d.b[0]===0x50,{name:d.name});
  pruef(theme+': kein Systemtext ohne Auftrag',await (async()=>{ const n=anfragen.length; await page.fill('#elio-ein','Hallo'); await page.click('[data-elio="senden"]'); await page.waitForTimeout(1500); return !JSON.stringify((anfragen[n]||{}).system||'').includes('KONVERTER:'); })());
  await page.evaluate(()=>{ const s=document.querySelector('#elio-kv'); if(s) s.scrollTop=0; });
  await page.screenshot({path:BILD+`/konverter-${theme}.png`});
  pruef(theme+': keine Seitenfehler',fehler.length===0,fehler);
  await browser.close(); }
  console.log(`\n${ok} ok, ${nein} Fehler`); process.exit(nein?1:0); })();
