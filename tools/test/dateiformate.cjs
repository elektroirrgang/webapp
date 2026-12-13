// Test: Elio liest Dateiformate (Word, Excel alt/neu, OpenOffice, E-Mail, Kontakt, GAEB, ETS, ZIP) – node tools/test/dateiformate.cjs
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path');
const DIR=path.join(__dirname,'dateien'); let ok=0, nein=0;
const pruef=(n,w,i)=>{ if(w){ ok++; console.log('ok   ',n); } else { nein++; console.log('FEHLER',n,i===undefined?'':JSON.stringify(i).slice(0,600)); } };
const ERW={'angebot.docx':['Angebot Elektroinstallation','Herdanschluss','| 2 | Herdanschluss | 120,00 € |'],'angebot.odt':['Angebot Elektroinstallation','Herdanschluss'],'angebot.doc':['Angebot Elektroinstallation','Herdanschluss'],
  'messung.xlsx':['Blatt „Messwerte“','Licht EG','0,48 Ω'],'messung.xls':['Licht EG','0,48 Ω'],'messung.ods':['Licht EG','0,48 Ω'],
  'anfrage.eml':['Jörg Müller','Anfrage Wallbox für Garage','möchten eine 11-kW-Wallbox','Grüße','grundriss.pdf'],'kontakt.vcf':['Petra Kessler','Kessler GmbH','+49 170 1234567','Hauptstraße 5, 51545 Waldbröl'],
  'lv.x83':['Neubau Kita Waldbröl','01.0010','Schuko-Steckdose UP','150','NYM-J 3x1,5'],'projekt.knxproj':['EFH Kessler','1/0/1','Küche Licht schalten','Licht › EG','1.1.5','MDT AKS-0816.03','Haus › Küche'],
  'paket.zip':['Dateien im Archiv','Unterlagen/angebot.docx','Zählerschrank tauschen','Herdanschluss','Licht EG','PDF als Dokument']};
(async()=>{ const {browser,page,anfragen,fehler}=await T.oeffne({pfad:'/uebersicht/?elio=1',claude:['Gelesen.'],localStorage:{irrgang_demo:'1'}});
  for(const [f,soll] of Object.entries(ERW)){ const b=[...fs.readFileSync(path.join(DIR,f))];
    const r=await page.evaluate(async([f,b])=>{ try{ return await window.ElioDateiLesen(f,b); }catch(e){ return {fehler:String(e)}; } },[f,b]);
    const fehlt=soll.filter(s=>!(r&&r.lesen||'').includes(s)); pruef(f+' ('+(r&&r.art)+')',!fehlt.length,{fehlt,lesen:(r&&r.lesen||r&&r.fehler||'').slice(0,500)});
    if(f==='anfrage.eml') pruef('E-Mail: PDF-Anhang geht als Dokument mit',r.pdfs===1);
    if(f==='paket.zip') pruef('ZIP: PDF mit, __MACOSX ausgelassen, Unlesbares genannt',r.pdfs===1&&!r.lesen.includes('__MACOSX')&&r.hinweis.includes('foto.bin'),r); }
  /* ETS-Projekt mit Passwort (ETS6, AES) */
  { const b=[...fs.readFileSync(path.join(DIR,'projekt_passwort.knxproj'))];
    const r0=await page.evaluate(([b])=>window.ElioDateiLesen('p.knxproj',b),[b]); pruef('ETS mit Passwort: erkannt als gesperrt',r0.gesperrt===true,r0);
    const r1=await page.evaluate(([b])=>window.ElioDateiLesen('p.knxproj',b,'falsch123'),[b]); pruef('ETS falsches Passwort abgelehnt',r1.gesperrt&&r1.falsch,r1);
    const r2=await page.evaluate(([b])=>window.ElioDateiLesen('p.knxproj',b,'Irrgang2026'),[b]); pruef('ETS richtiges Passwort: Gruppenadressen gelesen',!r2.gesperrt&&r2.lesen.includes('1/0/1')&&r2.lesen.includes('MDT AKS-0816.03'),r2); }
  /* Ende-zu-Ende: Excel + ZIP anhängen, senden → Inhalt und Name kommen bei der KI an, Vorschau zeigt Inhalt */
  const inp=await page.evaluateHandle(()=>{ const i=document.createElement('input'); i.type='file'; i.multiple=true; i.id='testdatei'; document.body.appendChild(i); return i; });
  await page.setInputFiles('#testdatei',[path.join(DIR,'messung.xlsx'),path.join(DIR,'paket.zip')]);
  await page.evaluate(()=>{ const i=document.getElementById('testdatei'); const dt=new DataTransfer(); [...i.files].forEach(f=>dt.items.add(f)); const p=document.getElementById('elio-panel'); p.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true})); });
  await page.waitForFunction(()=>document.querySelectorAll('#elio-files .elio-file').length===2,null,{timeout:10000}).catch(()=>{});
  await page.waitForTimeout(800); await page.fill('#elio-ein','Was steht in den Dateien?'); await page.click('[data-elio="senden"]'); await page.waitForTimeout(2500);
  const a=anfragen[0]||{}, u=(a.messages||[])[0]||{}, txt=(u.content||[]).filter(c=>c.type==='text').map(c=>c.text).join(''), docs=(u.content||[]).filter(c=>c.type==='document').length;
  pruef('Excel-Inhalt und Name gehen an die KI',txt.includes('Datei: messung.xlsx (Excel)')&&txt.includes('0,48 Ω'),txt.slice(0,300));
  pruef('ZIP-Inhalt und PDF darin gehen an die KI',txt.includes('Datei: paket.zip (ZIP-Archiv)')&&txt.includes('Zählerschrank tauschen')&&docs===1,{docs});
  await page.locator('.elio-mw.ich .elio-bfile').nth(1).click(); await page.waitForTimeout(800);
  pruef('Vorschau zeigt ZIP als Verzeichnis',await page.evaluate(()=>[...document.querySelectorAll('.elio-zz')].some(z=>z.innerText.includes('Unterlagen'))));
  pruef('keine Seitenfehler',fehler.length===0,fehler);
  await page.screenshot({path:'/tmp/claude-0/df/vorschau.png'});
  await browser.close(); console.log(`\n${ok} ok, ${nein} Fehler`); process.exit(nein?1:0); })();
