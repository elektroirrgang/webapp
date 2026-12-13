// Abnahme der 30 Praxisbeispiele: node tools/test/genui_praxis.cjs [bilder-ordner] [pc|samsung] [light|dark]
// Jedes Beispiel kommt als Elio-Antwort in den Chat, muss gültig sein, die Sollwerte der Rechner zeigen und sich bedienen lassen.
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path');
const DIR=path.join(__dirname,'genui','praxis'), BILD=process.argv[2], GER=process.argv[3]||'pc', THEME=process.argv[4]||'light';
const SAM={viewport:{width:384,height:832},deviceScaleFactor:2.8125,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'};
const F=fs.readdirSync(DIR).filter(f=>f.endsWith('.json')).sort().map(f=>({nr:f.slice(0,2),...JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'))}));
let ok=0,nein=0; const pruef=(n,w,i)=>{ if(w){ok++;} else {nein++; console.log('FEHLER',n,i===undefined?'':JSON.stringify(i));} };
const zahl=s=>Number(String(s).replace(/\./g,'').replace(',','.'));
(async()=>{
  const mob=GER==='samsung';
  const {browser,page,anfragen,fehler}=await T.oeffne({pfad:mob?'/uebersicht/':'/uebersicht/?elio=1',geraet:mob?SAM:'pc',theme:THEME,claude:F.map(x=>x.frage+'\n```elio-ui\n'+JSON.stringify(x.block)+'\n```'),localStorage:{irrgang_demo:'1'}});
  if(mob){ await page.evaluate(()=>{ const b=document.createElement('button'); b.dataset.elio='auf'; document.body.appendChild(b); b.click(); }); await page.waitForTimeout(1500); }
  for(const [i,x] of F.entries()){
    await page.fill('#elio-ein','Beispiel '+x.nr); await page.click('[data-elio="senden"]');
    await page.waitForFunction(n=>document.querySelectorAll('.elio-mw.elio').length>=n&&!document.getElementById('elio-stream'),i+1,{timeout:20000}); await page.waitForTimeout(250);
    const b=page.locator('.elio-mw.elio').last(), g=b.locator('.gu[data-gu]');
    const fe=await b.locator('.gu-fehler').count(); if(fe){ pruef(x.nr+' gültig',false,await b.locator('.gu-fehler').innerText()); continue; } pruef(x.nr+' gültig',(await g.count())===1);
    if(x.expected){ const M=await g.locator('.gu-metric').evaluateAll(L=>L.map(m=>[m.querySelector('small').textContent,m.querySelector('.gu-mz').textContent]));
      const lab={drop:'Spannungsfall',percent:'Relativer Spannungsfall',energy:'Energie',cost:'Kosten',current:'Strom',power:'Leistung',apparent:'Scheinleistung S',active:'Wirkleistung P',reactive:'Blindleistung Q',input:'Elektrische Leistung',totalR:'Gesamtwiderstand',totalI:'Gesamtstrom',resistance:'Leiterwiderstand',runtime:'Laufzeit',lux:'Mittlere Beleuchtungsstärke'};
      for(const [k,v] of Object.entries(x.expected)){ const m=M.find(z=>z[0]===lab[k])||(M.length===1?M[0]:null); pruef(x.nr+' Sollwert '+k,m&&Math.abs(zahl(m[1])-v)<0.006,[k,v,m]); } }
    /* Bedienen je nach Baustein */
    if(await g.locator('[data-schritt-d="1"]').count()){ await g.locator('[data-schritt-d="1"]').click(); await page.waitForTimeout(80); pruef(x.nr+' Schritt weiter',(await g.locator('.gu-ls-chip.an').innerText()).startsWith('2.')); }
    if(await g.locator('[data-antw]').count()){ await g.locator('[data-antw]').nth(1).click(); await page.waitForTimeout(80); pruef(x.nr+' Entscheidung',(await g.locator('.gu-anz').innerText()).includes('2')); }
    if(await g.locator('[data-q]').count()){ await g.locator('[data-q]').first().fill('12'); await page.waitForTimeout(80); pruef(x.nr+' Menge 12',(await g.locator('[data-sum="0"]').innerText()).startsWith('102,00')); }
    if(await g.locator('[data-filt]').count()){ await g.locator('[data-filt]').nth(1).click(); await page.waitForTimeout(80); pruef(x.nr+' Filter',(await g.locator('tbody tr').count())<6); }
    if(await g.locator('.gu-punkt').count()){ await g.locator('.gu-punkt').first().click(); await page.waitForTimeout(80); pruef(x.nr+' Abhaken',(await g.locator('.gu-fort small').innerText()).startsWith('1 von')); }
    if(x.nr==='08'){ await g.locator('.gu-knopf:has-text("Tasterimpuls")').click(); await page.waitForTimeout(80); pruef('08 Impuls',(await g.locator('.gu-mz').first().innerText())==='1'); }
    if(x.nr==='02'){ pruef('02 ohne Regler',(await g.locator('input').count())===0,await g.locator('input').evaluateAll(L=>L.map(i=>i.outerHTML.slice(0,120)))); }
    if(BILD){ await g.evaluate(e=>e.scrollIntoView({block:'start'})); await page.waitForTimeout(150); await g.screenshot({path:path.join(BILD,`${x.nr}-${GER}-${THEME}.png`)}); }
  }
  pruef('keine Modellanfrage durchs Bedienen',anfragen.length===F.length,[anfragen.length,F.length]);
  pruef('keine Seitenfehler',fehler.length===0,fehler);
  await browser.close(); console.log(`${ok} ok, ${nein} Fehler`); process.exit(nein?1:0);
})();
