// Reproduce the deterministic hint regression on all supplied boards.
// Run: node verify-hints.cjs. Only this audit sees the stored answer.
const fs = require('node:fs');
const path = require('node:path');
const s = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const prefix=s.match(/const colorNames=\[[^\n]+\];/)[0]+'\n'+s.match(/const thaiColors=\[[^\n]+\];/)[0]+'\n'+s.slice(s.indexOf('function localGroup('),s.indexOf('function hintGuideInfo('));
const engine=s.slice(s.indexOf('function logicHint('),s.indexOf('function blocked(',s.indexOf('function logicHint(')));
const hint=new Function(prefix+'\n'+engine+'\nreturn logicHint;')();
const boards=JSON.parse(s.match(/const levels=(\[[^\n]+\]);/)[1]).concat(JSON.parse(s.match(/const extraLevels=(\[[^\n]+\]);/)[1]).map(([n,b,s])=>({n,b:[...b].map(x=>parseInt(x,16)),s:[...s].map(x=>parseInt(x,16))})));
const counts={},stalled=[];let solved=0,steps=0,checks=0;
for(let idx=0;idx<boards.length;idx++){
 const {n,b,s:ans}=boards[idx],truth=new Set(ans.map((c,r)=>r*n+c)),yes=new Set(),no=new Set();
 for(let t=0;t<n*n+n&&yes.size<n;t++){
  const v=hint(n,b,yes,no,true);
  if(v.target<0)break;
  if(!v.targets?.length||!v.targets.includes(v.target))throw Error('Missing targets at level '+(idx+1));
  counts[v.title]=(counts[v.title]||0)+1;steps++;
  for(const i of v.targets){
   if(!Number.isInteger(i)||i<0||i>=n*n||truth.has(i)!==(v.kind==='cat'))throw Error('Unsound target at level '+(idx+1)+': '+i);
   (v.kind==='cat'?yes:no).add(i);checks++;
  }
  if(v.pages)for(const p of v.pages)if(!p.en||!p.th||p.targets.some(i=>!v.targets.includes(i)))throw Error('Invalid hint page at level '+(idx+1));
 }
 if(yes.size===n)solved++;else stalled.push(idx+1);
}
console.log(JSON.stringify({boards:boards.length,solved,steps,checks,counts,stalled},null,2));
if(stalled.length)process.exitCode=1;
