/* Regressionstest NFC-Diagnose (src/nfc-diag.js): bytegenaue Extraktion aus NFC-Tools-Exporten (Intel HEX) und aus Web-NFC-Datensätzen,
   getrennte Profile, experimentelle PAT-ONE-Deutung. Aufruf: node tools/test-nfc.cjs
   Referenz (Max 02.12.2026, Wiha PAT ONE):
     export.hex  – Anzeige PASS; RISO > 19,99 MΩ; IEA < 0,20 mA – Binär 00 48 82 35 00 00 00 00 00 00 14 C8 CF D7 00 00 00 00 00 00
     export2.hex – Anzeige FAIL; RPE > 19,99 Ω; RISO ohne Messwert – Binär 00 20 82 35 CF 97 00 00 00 00 00 00 00 00 00 00 00 00 00 00
     Text in beiden: 0025050058,20/05/2025,1.00
   Liegen die echten Exporte unter tools/testdaten/nfc/ (export.hex, export2.hex), werden sie geprüft. Sonst werden synthetische
   Speicherabbilder (Typ-2-Aufbau, *.synthetisch.hex) mit denselben Nutzdaten geprüft – das ersetzt den Test mit den echten Dateien nicht. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'tools/testdaten/nfc');
const box={IC:{},console,TextDecoder,TextEncoder,Uint8Array,DataView,ArrayBuffer,Map,Set,btoa,atob,window:{},navigator:{userAgent:'test'},document:{addEventListener(){}}};
vm.createContext(box); vm.runInContext(fs.readFileSync(path.join(root,'src/nfc-diag.js'),'utf8'),box);
const run=(f,...a)=>box[f](...a);
const FAELLE=[
  {datei:'export.hex',bin:'00 48 82 35 00 00 00 00 00 00 14 C8 CF D7 00 00 00 00 00 00',erw:{RPE:null,IEA:0.2,RISO:19.99}},
  {datei:'export2.hex',bin:'00 20 82 35 CF 97 00 00 00 00 00 00 00 00 00 00 00 00 00 00',erw:{RPE:19.99,IEA:null,RISO:null}}];
const TEXT='0025050058,20/05/2025,1.00';

/* synthetisches Typ-2-Speicherabbild (NTAG-ähnlich) → Intel HEX */
function synth(binHex){ const bin=[...run('nfcAusHex',binHex)], mime=[...Buffer.from('application/octet-stream')], txt=[...Buffer.from(TEXT)];
  const r1=[0x92,mime.length,bin.length,...mime,...bin], tp=[0x02,...Buffer.from('en'),...txt], r2=[0x51,1,tp.length,0x54,...tp], ndef=[...r1,...r2];
  const mem=[0x04,0x11,0x22,0xBB,0x33,0x44,0x55,0x66,0x77,0x48,0x00,0x00,0xE1,0x10,0x3E,0x00,0x03,ndef.length,...ndef,0xFE]; while(mem.length%16) mem.push(0);
  const Z=[]; for(let a=0;a<mem.length;a+=16){ const d=mem.slice(a,a+16), rec=[d.length,a>>8,a&255,0,...d]; const cs=(256-rec.reduce((s,x)=>s+x,0)%256)%256;
    Z.push(':'+[...rec,cs].map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join('')); }
  return Z.join('\n')+'\n:00000001FF\n'; }

let echt=0;
for(const F of FAELLE){
  const real=path.join(dir,F.datei), syn=path.join(dir,F.datei.replace('.hex','.synthetisch.hex'));
  fs.writeFileSync(syn,synth(F.bin));
  const quelle=fs.existsSync(real)?(echt++,real):syn;
  const E=run('nfcAusExport',fs.readFileSync(quelle,'utf8'));
  assert.deepEqual([...E.fehler],[],`${F.datei}: Fehler beim Einlesen`);
  assert.equal(E.records.length,2,`${F.datei}: zwei NDEF-Datensätze`);
  const b=E.records.find(r=>r.recordType==='mime'), t=E.records.find(r=>r.recordType==='text');
  assert.equal(b.mediaType,'application/octet-stream'); assert.equal(b.laenge,20); assert.equal(b.hex,F.bin,`${F.datei}: Binärdaten bytegenau`);
  assert.equal(Buffer.from(b.base64,'base64').toString('hex').toUpperCase(),F.bin.replace(/ /g,''),'Base64 bytegenau');
  assert.equal(b.ndef.payloadHex,F.bin,'MIME: komplette Nutzlast = Daten'); assert.equal(b.text,null,'Binärdaten nicht als Text');
  assert.equal(t.text,TEXT); assert.equal(t.encoding,'utf-8');
  /* Web-NFC-Datensatz nachbilden – DataView mitten in einem größeren Puffer (byteOffset ≠ 0) */
  const groß=new Uint8Array(64).fill(0xAA), roh=run('nfcAusHex',F.bin); groß.set(roh,7);
  const W=run('nfcAusWebNfc',{recordType:'mime',mediaType:'application/octet-stream',data:new DataView(groß.buffer,7,20)},1);
  assert.equal(W.hex,F.bin,'Web NFC: bytegenau trotz byteOffset'); assert.equal(W.base64,b.base64);
  const tb=Buffer.from(TEXT), tg=new Uint8Array(40).fill(0x55); tg.set(tb,3);
  const WT=run('nfcAusWebNfc',{recordType:'text',encoding:'utf-8',lang:'en',data:new DataView(tg.buffer,3,tb.length)},2);
  const V=run('nfcVergleich',[W,WT],E.records); assert(V.every(z=>z.ok),`${F.datei}: App-Scan und Export bytegleich`);
  /* Abweichung wird erkannt */
  const anders={...W,hex:W.hex.replace(/^00/,'01')}; assert.equal(run('nfcVergleich',[anders,WT],E.records)[0].ok,false);
  /* Profile getrennt: PAT experimentell, MFT nur roh */
  const pat=run('nfcDeutung',{profil:{k:'pat'},records:E.records}), mft=run('nfcDeutung',{profil:{k:'mft'},records:E.records});
  assert.equal(mft,null,'MFT ONE: keine Decodierung'); assert.equal(pat.passt,true); assert.equal(pat.bestaetigt,false);
  for(const f of pat.felder){ assert.equal(f.kandidat,F.erw[f.name],`${F.datei}: ${f.name}`); assert.equal(f.leer,F.erw[f.name]===null); }
  assert.deepEqual([...pat.textFelder],TEXT.split(','));
}
/* andere Länge → Hypothese passt nicht, Daten bleiben unverändert */
const kurz=run('nfcPatExperimentell',[{recordType:'mime',mediaType:'application/octet-stream',hex:'00 01 02'}]); assert.equal(kurz.passt,false);
/* kaputte Prüfsumme wird gemeldet */
assert(run('nfcIntelHex',':0400000001020304F0\n:00000001FF').fehler.some(x=>/Prüfsumme/.test(x)));
console.log(`NFC-Diagnose: alle Tests bestanden (${echt?`${echt} echte Exporte`:'nur synthetische Speicherabbilder – echte export.hex/export2.hex fehlen noch'})`);
