// Elio-App-Symbol (Stern + Plakette „AI“, Max 15.12.2026) aus brand/elio-icon.svg rendern – mit der App-Schrift Manrope.
// Aufruf: node tools/elio_icon.cjs && python3 tools/icons_rund.py
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
const W=path.resolve(__dirname,'..'), svg=fs.readFileSync(path.join(W,'brand/elio-icon.svg'),'utf8');
const font=fs.readFileSync(path.join(W,'vendor/fonts/manrope-latin-800-normal.woff2')).toString('base64');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:512,height:512}});
  const seite=(skala)=>`<html><head><style>@font-face{font-family:"Manrope";font-weight:800;src:url(data:font/woff2;base64,${font}) format("woff2")}body{margin:0;background:#fff}
    .k{width:512px;height:512px;display:flex;align-items:center;justify-content:center}.k svg{width:${512*skala}px;height:${512*skala}px}</style></head><body><div class="k">${svg}</div></body></html>`;
  for(const [name,skala,groesse] of [['icon-512',1,512],['icon-192',1,192],['icon-180',1,180],['icon-maskable-512',0.8,512]]){
    await p.setViewportSize({width:512,height:512}); await p.setContent(seite(skala)); await p.evaluate(()=>document.fonts.ready);
    const ziel=path.join(W,'elio',name+'.png'); await p.screenshot({path:ziel});
    if(groesse!==512){ const p2=await b.newPage({viewport:{width:groesse,height:groesse}}); await p2.setContent(`<body style="margin:0"><img src="data:image/png;base64,${fs.readFileSync(ziel).toString('base64')}" style="width:${groesse}px;height:${groesse}px;display:block"></body>`); await p2.screenshot({path:ziel}); await p2.close(); } }
  await b.close(); console.log('elio-Symbole ok'); })();
