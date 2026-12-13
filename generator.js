
function decodeBoard([n,b,s,d,w]){return {n,b:[...b].map(x=>parseInt(x,16)),s:[...s].map(x=>parseInt(x,16)),d,w}}
function encodeBoard({n,b,s,d,w}){return [n,b.map(x=>x.toString(16)).join(''),s.map(x=>x.toString(16)).join(''),d,w]}
function puzzleKey(n,b){let fs=[];for(let t=0;t<8;t++){let m=new Map(),z='';for(let r=0;r<n;r++)for(let c=0;c<n;c++){let x=r,y=c;if(t&4)[x,y]=[y,x];if(t&1)x=n-1-x;if(t&2)y=n-1-y;let k=b[x*n+y];if(!m.has(k))m.set(k,m.size);z+=m.get(k).toString(16)}fs.push(z)}return n+':'+fs.sort()[0]}
function neighbors(n,i){let r=Math.floor(i/n),c=i%n;return [r?i-n:-1,r<n-1?i+n:-1,c?i-1:-1,c<n-1?i+1:-1].filter(j=>j>=0)}
function regionConnected(n,b,k){let cells=b.map((x,i)=>x===k?i:-1).filter(i=>i>=0);if(!cells.length)return false;let seen=new Set([cells[0]]),q=[cells[0]];for(let i of q)for(let j of neighbors(n,i))if(b[j]===k&&!seen.has(j)){seen.add(j);q.push(j)}return seen.size===cells.length}
function uniquePuzzle(n,b,ans){let ct=0,nodes=0,cur=[],sol=null;function dfs(r,cols,regs,prev){if(++nodes>400000||ct>1)return;if(r===n){ct++;sol=cur.slice();return}for(let c=0;c<n;c++){let k=b[r*n+c];if((cols&(1<<c))||(regs&(1<<k))||(r&&Math.abs(c-prev)<=1))continue;cur[r]=c;dfs(r+1,cols|(1<<c),regs|(1<<k),c);if(ct>1||nodes>400000)return}}dfs(0,0,0,-100);return nodes<=400000&&ct===1&&sol.join()===ans.join()}
function ratePuzzle(n,b,s,hint,stars){let yes=new Set(),no=new Set(),truth=new Set(s.map((c,r)=>r*n+c)),d=1,w=0;for(let t=0;t<n*n+n&&yes.size<n;t++){let h=hint(n,b,yes,no,true);if(h.target<0)return null;let k=stars(h.title);if(!k)return null;d=Math.max(d,k);w+=2**(k-1);for(let i of h.targets){if(truth.has(i)!==(h.kind==='cat'))return null;(h.kind==='cat'?yes:no).add(i)}}return yes.size===n?{d,w}:null}
function mutatePuzzle(base,rng,seen,hint,stars){let {n,b,s}=base;b=b.slice();let truth=new Set(s.map((c,r)=>r*n+c)),m=1+Math.floor(rng()*3);for(let t=0;t<m;t++){let e=[];for(let i=0;i<b.length;i++)if(!truth.has(i))for(let j of neighbors(n,i))if(b[i]!==b[j])e.push([i,b[j]]);if(!e.length)break;let [i,k]=e[Math.floor(rng()*e.length)],old=b[i];b[i]=k;if(!regionConnected(n,b,old))b[i]=old}let key=puzzleKey(n,b);if(seen.has(key))return null;seen.add(key);if(!uniquePuzzle(n,b,s))return null;let rating=ratePuzzle(n,b,s,hint,stars);return rating?{n,b,s,...rating}:null}

function solutionKey(a){return a.n+':'+a.s.map(v=>v.toString(16)).join('')}
function solveUnique(n,b){
 let ct=0,nodes=0,cur=[],sol=null;
 function dfs(r,cols,regs,prev){if(++nodes>400000||ct>=2)return;if(r===n){ct++;sol=cur.slice();return}for(let c=0;c<n;c++){let k=b[r*n+c];if((cols&(1<<c))||(regs&(1<<k))||(r&&Math.abs(c-prev)<=1))continue;cur[r]=c;dfs(r+1,cols|1<<c,regs|1<<k,c);if(ct>=2||nodes>400000)return}}
 dfs(0,0,0,-99);return ct===1&&nodes<=400000?sol:null
}
function randomPuzzle(n,rng,balanced=false){
 const rand=k=>Math.floor(rng()*k);let s=[],mask=0;
 function rec(r){if(r===n)return true;let cs=Array.from({length:n},(_,c)=>c).filter(c=>!(mask&(1<<c))&&(!r||Math.abs(c-s[r-1])>1));while(cs.length){let c=cs.splice(rand(cs.length),1)[0];s[r]=c;mask|=1<<c;if(rec(r+1))return true;mask^=1<<c}return false}
 if(!rec(0))return null;let b=Array(n*n).fill(-1),edges=[],sizes=Array(n).fill(1);
 for(let r=0;r<n;r++)b[r*n+s[r]]=r;
 for(let r=0;r<n;r++)for(let j of neighbors(n,r*n+s[r]))if(b[j]<0)edges.push([j,r]);
 let weights=Array.from({length:n},()=>Math.exp((rng()-.5)*(balanced?2:4))),power=balanced?-.5:.5;
 while(edges.length){let ix=rand(edges.length);for(let j=0;j<(balanced?4:2);j++){let k=rand(edges.length);if(weights[edges[k][1]]*sizes[edges[k][1]]**power>weights[edges[ix][1]]*sizes[edges[ix][1]]**power)ix=k}let [i,k]=edges[ix];edges[ix]=edges.at(-1);edges.pop();if(b[i]>=0)continue;b[i]=k;sizes[k]++;for(let j of neighbors(n,i))if(b[j]<0)edges.push([j,k])}
 return {n,b,s}
}
function growPuzzle(base,rng){
 const n=base.n+1,rand=k=>Math.floor(rng()*k);if(n>12)return null;let rr=rand(n),cc=rand(n),s=Array(n);
 for(let r=0;r<base.n;r++)s[r+(r>=rr)]=base.s[r]+Number(base.s[r]>=cc);s[rr]=cc;
 if(s.some((c,r)=>r&&Math.abs(c-s[r-1])<=1))return null;
 let b=Array(n*n).fill(-1);for(let r=0;r<base.n;r++)for(let c=0;c<base.n;c++)b[(r+(r>=rr))*n+c+(c>=cc)]=base.b[r*base.n+c];b[rr*n+cc]=n-1;
 let todo=b.map((v,i)=>v<0?i:-1).filter(i=>i>=0);
 for(let i of todo){let r=Math.floor(i/n),c=i%n;if(r===rr&&rr>0&&rr<n-1&&b[i-n]===b[i+n])b[i]=b[i-n];else if(c===cc&&cc>0&&cc<n-1&&b[i-1]===b[i+1])b[i]=b[i-1]}
 for(let i of todo){if(b[i]>=0)continue;let ns=neighbors(n,i).map(j=>b[j]).filter(x=>x>=0);if(!ns.length)return null;b[i]=ns[rand(ns.length)]}
 return Array.from({length:n},(_,k)=>regionConnected(n,b,k)).every(Boolean)?{n,b,s}:null
}

function shrinkPuzzle(base,rng){
 const n=base.n-1;if(n<5)return null;const sizes=Array(base.n).fill(0);for(const x of base.b)sizes[x]++;const eligible=base.s.map((c,r)=>r).filter(r=>sizes[base.b[r*base.n+base.s[r]]]===1);if(!eligible.length)return null;
 const rr=eligible[Math.floor(rng()*eligible.length)],cc=base.s[rr],k=base.b[rr*base.n+cc],b=[],s=[];
 for(let r=0;r<base.n;r++){if(r===rr)continue;const col=base.s[r];s.push(col-Number(col>cc));for(let c=0;c<base.n;c++){if(c===cc)continue;const a=base.b[r*base.n+c];if(a===k)return null;b.push(a-Number(a>k))}}
 if(s.some((c,r)=>r&&Math.abs(c-s[r-1])<=1))return null;
 return Array.from({length:n},(_,i)=>regionConnected(n,b,i)).every(Boolean)?{n,b,s}:null
}
function reseedPuzzle(base,rng){
 const {n}=base,b=base.b.slice(),rand=k=>Math.floor(rng()*k);
 for(let t=0,m=1+rand(8);t<m;t++){let i=rand(n*n),ns=neighbors(n,i),k=b[ns[rand(ns.length)]],old=b[i];if(k===old)continue;b[i]=k;if(!regionConnected(n,b,old))b[i]=old}
 let s=solveUnique(n,b);return s?{n,b,s}:null
}
function verifyCandidate(a,seen,hint,stars){
 if(!a||!uniquePuzzle(a.n,a.b,a.s)||!Array.from({length:a.n},(_,k)=>regionConnected(a.n,a.b,k)).every(Boolean))return null;
 let key=puzzleKey(a.n,a.b);if(seen.has(key))return null;seen.add(key);let rating=ratePuzzle(a.n,a.b,a.s,hint,stars);return rating?{...a,...rating}:null
}

function seededRandom(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
if(typeof module!=='undefined')module.exports={decodeBoard,encodeBoard,puzzleKey,uniquePuzzle,regionConnected,ratePuzzle,mutatePuzzle,seededRandom,solutionKey,solveUnique,randomPuzzle,growPuzzle,shrinkPuzzle,reseedPuzzle,verifyCandidate};
