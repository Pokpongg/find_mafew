// Reproduce the deterministic hint regression on all supplied boards.
// Run: node verify-hints.cjs. Only this audit sees the stored answer.
const fs = require('node:fs');
const path = require('node:path');
const s = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const prefix=s.match(/const colorNames=\[[^\n]*\];/)[0]+'\n'+s.match(/const thaiColors=\[[^\n]*\];/)[0]+'\n'+s.slice(s.indexOf('function localGroup('),s.indexOf('function hintGuideInfo('));
const engine=s.slice(s.indexOf('function hintFocusScore('),s.indexOf('function blocked(',s.indexOf('function logicHint(')));
const {hint,stars}=new Function(prefix+'\n'+engine+'\nreturn {hint:logicHint,stars:techniqueStars};')();
const boards=JSON.parse(s.match(/const levels=(\[[^\n]*\]);/)[1]).concat(JSON.parse(s.match(/const extraLevels=(\[[^\n]*\]);/)[1]).concat(JSON.parse(s.match(/const campaignSeed=(\[[^\n]*\]);/)[1])).map(([n,b,s,d,w])=>({n,b:[...b].map(x=>parseInt(x,16)),s:[...s].map(x=>parseInt(x,16)),d,w})));
// Optional player path includes focus, manual elimination and Triple Intersection.
const player=process.argv.includes('--player'),auto=!process.argv.includes('--manual');
if(player)boards.splice(0,500);
const counts={},tiers={},stalled=[];let solved=0,steps=0,checks=0;
for(let idx=0;idx<boards.length;idx++){
 const {n,b,s:ans,d,w}=boards[idx],truth=new Set(ans.map((c,r)=>r*n+c)),yes=new Set(),no=new Set();
 let max=1,work=0,focus=[{region:idx%n,weight:3}];
 for(let t=0;t<n*n+n&&yes.size<n;t++){
  let v=hint(n,b,yes,no,auto,player?focus:null,player);
  if(player&&v.target<0&&!v.review)v=hint(n,b,yes,no,auto,null,true);
  if(player)focus=[{cell:v.target,weight:0.5}];
  if(v.target<0)break;
  if(!v.targets?.length||!v.targets.includes(v.target))throw Error('Missing targets at level '+(idx+1));
  const k=stars(v.title);if(!k)throw Error('Unrated technique '+v.title);max=Math.max(max,k);work+=2**(k-1);
  counts[v.title]=(counts[v.title]||0)+1;steps++;
  for(const i of v.targets){
   if(!Number.isInteger(i)||i<0||i>=n*n||truth.has(i)!==(v.kind==='cat'))throw Error('Unsound target at level '+(idx+1)+': '+i);
   (v.kind==='cat'?yes:no).add(i);checks++;
  }
  if(v.pages)for(const p of v.pages)if(!p.en||!p.th||p.targets.some(i=>!v.targets.includes(i)))throw Error('Invalid hint page at level '+(idx+1));
 }
 if(yes.size===n){if(!player&&auto&&(d!==max||w!==work))throw Error('Difficulty mismatch at level '+(idx+1));tiers[d]=(tiers[d]||0)+1;solved++}else stalled.push(idx+1);
}
console.log(JSON.stringify({player,auto,boards:boards.length,solved,steps,checks,counts,tiers,stalled},null,2));
if(stalled.length)process.exitCode=1;
