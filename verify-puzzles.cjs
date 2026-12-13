// Independent audit of the stored Finding maFew boards.
// Run: node verify-puzzles.cjs
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const base = JSON.parse(source.match(/const levels=(\[[^\n]*\]);/)[1]);
const extra = JSON.parse(source.match(/const extraLevels=(\[[^\n]*\]);/)[1]);
const campaign = JSON.parse(source.match(/const campaignSeed=(\[[^\n]*\]);/)[1]);
const assert = require('node:assert/strict');
assert.deepEqual(campaign, JSON.parse(fs.readFileSync(path.join(__dirname,'campaign-v3.json'),'utf8')));
assert.equal(campaign.length,600);
for(let d=1;d<=6;d++)assert.equal(campaign.filter(x=>x[3]===d).length,100);
const campaignAnswers = new Set(campaign.map(x=>x[2])).size;
assert.equal(campaignAnswers,600,'Repeated cat positions across campaign tiers');
const boards = base.concat(extra.concat(campaign).map(([n,b,s]) => ({
  n, b: Array.from(b,c=>parseInt(c,16)), s: Array.from(s,c=>parseInt(c,16))
})));
const hist={}, canonical=new Set();
let nodes=0,maxNodes=0,unique=0,valid=0,connected=0,duplicate=0;
for(const {n,b,s} of boards){
  if(b.length!==n*n||s.length!==n||b.some(k=>!Number.isInteger(k)||k<0||k>=n))throw Error('Invalid board data');
  hist[n]=(hist[n]||0)+1;
  let ct=0,vis=0,solution=null,cur=[];
  function dfs(r,cols,regions,prev){
    vis++;
    if(ct>=2)return;
    if(r===n){ct++;solution=cur.slice();return}
    for(let c=0;c<n;c++){
      const k=b[r*n+c];
      if((cols&(1<<c))||(regions&(1<<k))||(r>0&&Math.abs(c-prev)<=1))continue;
      cur[r]=c;
      dfs(r+1,cols|(1<<c),regions|(1<<k),c);
      if(ct>=2)return;
    }
  }
  dfs(0,0,0,-100);
  nodes+=vis;maxNodes=Math.max(maxNodes,vis);
  if(ct===1)unique++;
  if(ct===1&&solution.join()===s.join())valid++;
  let ok=true;
  for(let k=0;k<n;k++){
    const cells=b.map((x,i)=>x===k?i:-1).filter(i=>i>=0);
    if(!cells.length){ok=false;break}
    const seen=new Set([cells[0]]),queue=[cells[0]];
    for(const i of queue){
      const r=Math.floor(i/n),c=i%n;
      for(const j of [r>0?i-n:-1,r<n-1?i+n:-1,c>0?i-1:-1,c<n-1?i+1:-1])
        if(j>=0&&b[j]===k&&!seen.has(j)){seen.add(j);queue.push(j)}
    }
    if(seen.size!==cells.length)ok=false;
  }
  if(ok)connected++;
  const forms=[];
  for(let t=0;t<8;t++){
    const labels=new Map();let str='';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){
      let x=r,y=c;
      if(t&4)[x,y]=[y,x];
      if(t&1)x=n-1-x;
      if(t&2)y=n-1-y;
      const k=b[x*n+y];
      if(!labels.has(k))labels.set(k,labels.size);
      str+=labels.get(k).toString(16);
    }
    forms.push(str);
  }
  const key=n+':'+forms.sort()[0];
  if(canonical.has(key))duplicate++;
  canonical.add(key);
}
console.log(JSON.stringify({count:boards.length,campaignAnswers,hist,unique,valid,connected,distinct:canonical.size,duplicate,nodes,maxNodes},null,2));
if(boards.length!==unique||unique!==valid||connected!==boards.length||duplicate)process.exitCode=1;
