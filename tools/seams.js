// Checks that the City is connected: every road and river meets its neighbor, none runs nowhere, no join is too steep,
// and every district on Earth has a place. usage: node tools/seams.js [index.html]   (exits 1 if anything is wrong)
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
function check(){const L=cityLayout(),bad=[...L.issues];
  for(const s of L.stubs){if(!s.a||!s.b||s.jog)continue;const P=s.p;for(let j=1;j<P.length;j++){const dx=Math.abs(P[j][0]-P[j-1][0]),dy=Math.abs(P[j][1]-P[j-1][1]),al=s.a.ox?dy:dx,nr=s.a.ox?dx:dy;
    if(al>3.5*nr+.05){bad.push('steep join: '+LEVELS[s.a.m.i].name+' '+s.a.sd+' to '+LEVELS[s.b.m.i].name);break}}}
  const onm=LEVELS.filter((l,i)=>onMap(i)).length;if(L.D.length!==onm)bad.push('placed '+L.D.length+' of '+onm);
  return{bad,roads:L.stubs.length,rivers:L.water.length,piers:L.piers.length}}
(async()=>{const f=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
// the game keeps its state private: open a copy with a hook that reads the layout
const tmp=path.join(path.dirname(f),'.seams-check.html');fs.writeFileSync(tmp,fs.readFileSync(f,'utf8').replace('window.__game={','window.__game={ev:s=>eval(s),'));
try{await p.goto('file://'+tmp);await p.waitForTimeout(800);
const r=await p.evaluate(src=>window.__game.ev(src),'('+check.toString()+')()');
console.log(`${r.roads} road joins, ${r.rivers} river joins, ${r.piers} piers`);for(const x of r.bad)console.log('PROBLEM '+x);for(const e of errs)console.log('ERROR '+e);
process.exitCode=r.bad.length||errs.length?1:0}finally{fs.unlinkSync(tmp);await b.close()}})();
