// Prüft alle eingebetteten Skripte der vier gebauten Apps auf Syntaxfehler. Aufruf im Repo-Ordner: node tools/syntaxcheck.cjs
const fs=require("fs");
const apps=["uebersicht","evse","baustelle","echeck"];
let bad=0;
for(const a of apps){
  const html=fs.readFileSync(a+"/index.html","utf8");
  const re=/<script\b([^>]*)>([\s\S]*?)<\/script>/gi;let m,i=0;
  while((m=re.exec(html))){
    if(/\bsrc=/.test(m[1]))continue;
    if(/type=["'](application\/json|importmap)["']/.test(m[1]))continue;
    i++;
    try{new Function(m[2]);}catch(e){bad++;console.log(`FEHLER ${a} script#${i}: ${e.message}`);}
  }
  console.log(`${a}: ${i} inline-skripte geprüft`);
}
console.log(bad? `\n== ${bad} SYNTAXFEHLER ==` : "\n== alle inline-skripte ok ==");
process.exit(bad?1:0);
