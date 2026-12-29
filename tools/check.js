// Compiles every inline <script> in the page without running it. Exits 1 on a syntax error.
// Usage: node tools/check.js [index.html]
const fs=require('fs'),vm=require('vm');
const file=process.argv[2]||'index.html',src=fs.readFileSync(file,'utf8');
const re=/<script>([\s\S]*?)<\/script>/g;let m,n=0,bad=0;
while((m=re.exec(src))){n++;const line=src.slice(0,m.index).split('\n').length;
  try{new vm.Script(m[1],{filename:`${file} (script ${n}, starts line ${line})`})}
  catch(e){bad++;console.error(`${file}: script ${n} (starts line ${line}): ${e.message}`);const st=(e.stack||'').split('\n').slice(0,3).join('\n');console.error(st)}}
if(!n){console.error(`${file}: no inline scripts found`);process.exit(1)}
if(bad)process.exit(1);console.log(`${file}: ${n} script(s) clean`);
