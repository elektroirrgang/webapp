// Macht Standard-Screenshots von Elio (PC, iPhone, iPad; hell und dunkel) in einen Ordner.
// Aufruf: node tools/test/ansichten.cjs <ordner>   (mit WURZEL=<anderer Repo-Ordner> für den Vergleichsstand)
// Danach vergleichen: python3 tools/test/bildvergleich.py <ordnerVorher> <ordnerNachher>
const T=require('./hilfe.cjs'), fs=require('fs'), path=require('path');
const ziel=process.argv[2]||'ansichten'; fs.mkdirSync(ziel,{recursive:true});
const p=n=>path.join(ziel,n+'.png'), Z=1765440000000;
(async()=>{ const {chromium}=require('playwright'); const browser=await chromium.launch(); let n=0;
 for(const theme of ['light','dark']){
  let {kontext,page}=await T.oeffne({browser,theme,geraet:'pc',zeit:Z,pfad:'/uebersicht/?elio=1'});
  await T.bild(page,p(`pc_start_${theme}`)); n++;
  await page.click('.elio-deinst'); await T.bild(page,p(`pc_einstellungen_${theme}`)); n++; await page.keyboard.press('Escape');
  await page.fill('#elio-ein','Hallo Test'); await page.press('#elio-ein','Enter'); await page.waitForTimeout(2500); await T.bild(page,p(`pc_chat_${theme}`)); n++;
  await page.click('#elio-seitebtn'); await page.waitForTimeout(400); await T.bild(page,p(`pc_seitenbereich_${theme}`)); n++;
  for(const art of ['dokument','tabelle','daten','whiteboard']){ await page.click('[data-elio="splus"]'); await page.waitForTimeout(300); await page.click(`.elio-dmenu [data-elio="ausneu"][data-art="${art}"]`); await page.waitForTimeout(800); await T.bild(page,p(`pc_${art}_${theme}`)); n++; }
  await page.click('[data-elio="splus"]'); await page.waitForTimeout(300); await page.click('.elio-dmenu [data-elio="webneu"]'); await page.waitForTimeout(500); await T.bild(page,p(`pc_browser_${theme}`)); n++;
  await page.click('#elio-ein'); await page.keyboard.type('/'); await page.waitForTimeout(400); await T.bild(page,p(`pc_slash_${theme}`)); n++;
  await kontext.close();
  for(const g of ['iphone','ipad']){ ({kontext,page}=await T.oeffne({browser,theme,geraet:g,zeit:Z,pfad:'/uebersicht/'}));
   await page.click('[data-elio="auf"]'); await page.waitForTimeout(1500); await T.bild(page,p(`${g}_start_${theme}`)); n++;
   await page.fill('#elio-ein','Hallo Test'); await page.press('#elio-ein','Enter'); await page.waitForTimeout(2500); await T.bild(page,p(`${g}_chat_${theme}`)); n++;
   await kontext.close(); } }
 console.log(n,'Bilder in',ziel); await browser.close(); })();
