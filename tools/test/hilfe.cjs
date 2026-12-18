// Gemeinsame Test-Hilfen für Playwright: liefert die Apps direkt aus dem Repo aus (ohne Server, ohne Anmeldung).
// Nutzung:  const T=require('./tools/test/hilfe.cjs');
//           const {browser,page}=await T.oeffne({pfad:'/uebersicht/?elio=1', theme:'dark', geraet:'pc'});
// Optionen: wurzel (Repo-Ordner, Standard: dieses Repo oder env WURZEL), theme 'light'|'dark', geraet 'pc'|'iphone'|'ipad'|{viewport…},
//           rolle 'Entwickler'|'Mitarbeiter'|…, nutzer (E-Mail), ruhig (keine Animationen, Standard true), zeit (fester Date.now),
//           claude: Array oder Funktion(anfrage,nr) → Antworten der nachgebildeten Claude-API (Elio), localStorage: {schlüssel:wert}
const path=require('path'), fs=require('fs');
const {chromium,devices}=require('playwright');
const WURZEL=process.env.WURZEL||path.resolve(__dirname,'..','..');
const GERAETE={pc:{viewport:{width:1400,height:860}},laptop:{viewport:{width:1280,height:760},deviceScaleFactor:1.5},
  /* iPhone wie die installierte App vom Home-Bildschirm (Max 18.12.2026: Testbilder müssen das Apple-Dock zeigen, nicht das Android-Dock):
     volle Bildschirmhöhe 390×844, iOS-Regeln (@supports -webkit-touch-callout) und Ränder (Statusleiste 47 pt, Home-Balken 34 pt) werden nachgebildet */
  iphone:{...devices['iPhone 13'],viewport:{width:390,height:844},screen:{width:390,height:844}},iphone_safari:devices['iPhone 13'],ipad:devices['iPad Pro 11']};
const IOS_RAND={top:47,bottom:34,left:0,right:0};
/* Chromium kennt die iOS-Eigenheiten nicht: Text der ausgelieferten Dateien so umschreiben, als liefe Safari auf dem iPhone */
const iosText=t=>t.replace(/@supports\s*\(\s*-webkit-touch-callout\s*:\s*none\s*\)/g,'@supports (display:block)')
  .replace(/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(,[^()]*(\([^()]*\))?[^()]*)?\)/g,(m,k)=>IOS_RAND[k]+'px');

async function ausliefern(kontext,wurzel=WURZEL,ios=false){
  await kontext.route('http://localhost:8765/**',async r=>{ let u=decodeURIComponent(new URL(r.request().url()).pathname), f=path.join(wurzel,u);
    try{ if(fs.statSync(f).isDirectory()) f=path.join(f,'index.html'); }catch(e){ return r.fulfill({status:404,body:''}); }
    if(!fs.existsSync(f)) return r.fulfill({status:404,body:''});
    if(ios&&/\.(html|css|js)$/.test(f)){ const typ=f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':'text/html';
      return r.fulfill({status:200,contentType:typ+'; charset=utf-8',body:iosText(fs.readFileSync(f,'utf8'))}); }
    return r.fulfill({path:f}); }); }

async function oeffne(o={}){
  const browser=o.browser||await chromium.launch();
  const g=typeof o.geraet==='object'?o.geraet:(GERAETE[o.geraet||'pc']);
  const theme=o.theme||'light';
  const kontext=await browser.newContext({...g,colorScheme:theme,locale:'de-DE'});
  const ios=o.geraet==='iphone'&&o.ios!==false;
  await ausliefern(kontext,o.wurzel||WURZEL,ios);
  if(ios) await kontext.addInitScript(()=>{ /* wie vom Home-Bildschirm gestartet */
    try{ Object.defineProperty(navigator,'standalone',{get:()=>true}); }catch(e){}
    const mm=window.matchMedia.bind(window); window.matchMedia=q=>/display-mode:\s*standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){},onchange:null}:mm(q); });
  /* Statusleiste (Uhrzeit, Empfang, Akku) und Home-Balken wie am iPhone über das Bild legen – nur Anzeige, fängt keine Klicks */
  if(ios&&o.statusleiste!==false) await kontext.addInitScript(dunkel=>{ const setz=()=>{ if(document.getElementById('__ios_sb')||!document.body) return;
    const f=dunkel?'#fff':'#000', d=document.createElement('div'); d.id='__ios_sb';
    d.innerHTML=`<div style="position:fixed;left:0;right:0;top:0;height:47px;z-index:2147483647;pointer-events:none;display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 46px;box-sizing:border-box;font:600 17px -apple-system,'Inter',sans-serif;color:${f}"><span>9:41</span><span style="display:flex;gap:6px;align-items:center"><svg width="18" height="12" viewBox="0 0 18 12" fill="${f}"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="${f}" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2" fill="${f}"/><rect x="23" y="4" width="1.5" height="4" rx=".7" fill="${f}" opacity=".4"/></svg></span></div><div style="position:fixed;left:50%;bottom:8px;width:134px;height:5px;margin-left:-67px;border-radius:3px;background:${f};z-index:2147483647;pointer-events:none"></div>`;
    document.body.appendChild(d); };
    document.addEventListener('DOMContentLoaded',setz); setTimeout(setz,800); },theme==='dark');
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
