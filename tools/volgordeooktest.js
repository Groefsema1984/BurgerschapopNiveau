// Controle (keuring 16, 1-1-2027): elke andere goede volgorde (vijfde veld bij volgordes) is een volledige volgorde
// van alle stappen (elke index precies één keer) en niet gelijk aan de gewone volgorde.
const fs=require('fs'), path=require('path');
const dir=path.join(__dirname,'..','src','inhoud'); let fout=0, n=0;
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.js'))){
  const s=fs.readFileSync(path.join(dir,f),'utf8'); const re=/volgordes\('([^']+)',\s*`([\s\S]*?)`\)/g; let m;
  while((m=re.exec(s))){ for(const regel of m[2].split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('//'))){
    const d=regel.split('|').map(x=>x.trim()); if(d.length<5||!d[4]) continue;
    const k=d[2].split('>').length;
    for(const alt of d[4].split(';')){ n++; const o=alt.trim().split(/\s+/).map(Number);
      const ok=o.length===k&&new Set(o).size===k&&o.every(x=>Number.isInteger(x)&&x>=0&&x<k)&&o.some((x,i)=>x!==i);
      if(!ok){ fout++; console.log(`✗ ${f} ${m[1]}: "${alt.trim()}" is geen volledige andere volgorde van ${k} stappen`) } } } } }
console.log(fout?`✗ ${fout} van ${n} andere volgordes kloppen niet`:`✓ ${n} andere volgordes zijn volledig`); process.exit(fout?1:0);
