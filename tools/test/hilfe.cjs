// Gemeinsame Test-Hilfen für Playwright: liefert die Apps direkt aus dem Repo aus (ohne Server, ohne Anmeldung).
// Nutzung:  const T=require('./tools/test/hilfe.cjs');
//           const {browser,page}=await T.oeffne({pfad:'/uebersicht/?elio=1', theme:'dark', geraet:'pc'});
// Optionen: wurzel (Repo-Ordner, Standard: dieses Repo oder env WURZEL), theme 'light'|'dark', geraet 'pc'|'iphone'|'ipad'|{viewport…},
//           rolle 'Entwickler'|'Mitarbeiter'|…, nutzer (E-Mail), ruhig (keine Animationen, Standard true), zeit (fester Date.now),
//           claude: Array oder Funktion(anfrage,nr) → Antworten der nachgebildeten Claude-API (Elio), localStorage: {schlüssel:wert}
const path=require('path'), fs=require('fs');
const {chromium,devices}=require('playwright');
const WURZEL=process.env.WURZEL||path.resolve(__dirname,'..','..');
const GERAETE={pc:{viewport:{width:1400,height:860}},laptop:{viewport:{width:1280,height:760},deviceScaleFactor:1.5},iphone:devices['iPhone 13'],ipad:devices['iPad Pro 11']};

async function ausliefern(kontext,wurzel=WURZEL){
  await kontext.route('http://localhost:8765/**',async r=>{ let u=decodeURIComponent(new URL(r.request().url()).pathname), f=path.join(wurzel,u);
    try{ if(fs.statSync(f).isDirectory()) f=path.join(f,'index.html'); }catch(e){ return r.fulfill({status:404,body:''}); }
    return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''}); }); }

async function oeffne(o={}){
  const browser=o.browser||await chromium.launch();
  const g=typeof o.geraet==='object'?o.geraet:(GERAETE[o.geraet||'pc']);
  const theme=o.theme||'light';
  const kontext=await browser.newContext({...g,colorScheme:theme,locale:'de-DE'});
  await ausliefern(kontext,o.wurzel||WURZEL);
  const page=await kontext.newPage(); const fehler=[]; page.on('pageerror',e=>{ fehler.push(e.message); console.log('SEITENFEHLER',e.message); });
  const ls={evse_theme:theme,elio_modell:'claude',elio_claude_key:'x',...(o.ruhig===false?{}:{elio_ruhig:'1'}),...(o.localStorage||{})};
  await page.addInitScript(([ls,nutzer,rolle,zeit])=>{ for(const k in ls) localStorage.setItem(k,ls[k]);
    window.__EVSE_TEST_AUTH__={token:'x',account:{username:nutzer,name:nutzer==='m.pevec@elektro-irrgang.de'?'Max Pevec':'Test Nutzer',idTokenClaims:{roles:[rolle]}}};
    window.__EVSE_CONFIG__={sync:false}; window.open=()=>null; if(zeit) Date.now=()=>zeit;
    /* wechselnde Platzhalter im Eingabefeld anhalten, damit Bildvergleiche nicht zufällig abweichen */
    const si=window.setInterval; window.setInterval=(f,t,...x)=>String(f).includes('_phI')?0:si(f,t,...x); },
    [ls,o.nutzer||'m.pevec@elektro-irrgang.de',o.rolle||'Entwickler',o.zeit||0]);
  const anfragen=[]; let nr=0;
  await page.route('https://api.anthropic.com/**',r=>{ const a=JSON.parse(r.request().postData()||'{}'); anfragen.push(a);
    let antw=typeof o.claude==='function'?o.claude(a,nr):Array.isArray(o.claude)?o.claude[Math.min(nr,o.claude.length-1)]:null; nr++;
    if(typeof antw==='string') antw={stop_reason:'end_turn',content:[{type:'text',text:antw}]};
    r.fulfill({json:antw||{stop_reason:'end_turn',content:[{type:'text',text:'Testantwort'}]}}); });
  if(o.pfad){ await page.goto('http://localhost:8765'+o.pfad); await page.waitForTimeout(o.warten??3500); }
  return {browser,kontext,page,anfragen,fehler};
}
// Screenshot ohne Mauszeiger-Hover, Animationen und laufenden Abgleich
async function bild(page,datei,clip){ await page.mouse.move(1,1); await page.waitForTimeout(400);
  /* laufenden Abgleich (Ring am Profilbild) abwarten – sonst hängt das Bild vom Zeitpunkt ab */
  await page.waitForFunction(()=>!document.querySelector('[data-s="sync"]'),null,{timeout:5000}).catch(()=>{}); await page.screenshot({path:datei,clip,animations:'disabled',caret:'hide'}); }
module.exports={oeffne,ausliefern,bild,WURZEL,GERAETE};
