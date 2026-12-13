/* MAIE — local, two-dimensional Bayesian adaptive puzzle policy. No network or answer access. */
(function(root){
'use strict';
const N=21,grid=Array.from({length:N},(_,i)=>-3+i*.3),K=N*N,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sig=x=>1/(1+Math.exp(-x)),sum=a=>a.reduce((s,x)=>s+x,0);
const norm=a=>{const z=sum(a);return z>0&&Number.isFinite(z)?a.map(x=>x/z):Array(K).fill(1/K)};
const prior=()=>norm(Array.from({length:K},(_,i)=>Math.exp(-.5*((grid[Math.floor(i/N)]+.15)**2+(grid[i%N]+.15)**2))));
const fresh=()=>({v:1,p:prior(),t:0,wins:0,clean:0,maxD:0,form:.8,load:0,hints:0,history:[],last:null,plans:{}});
function restore(x){if(!x||x.v!==1||!Array.isArray(x.p)||x.p.length!==K||!x.p.every(v=>Number.isFinite(v)&&v>=0))return fresh();return {...fresh(),...x,p:norm(x.p),history:Array.isArray(x.history)?x.history.slice(-60):[]}}
function predict(p){let z=Array(K).fill(0);for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(const [di,wi] of [[-1,.1],[0,.8],[1,.1]])for(const [dj,wj] of [[-1,.1],[0,.8],[1,.1]])z[clamp(i+di,0,N-1)*N+clamp(j+dj,0,N-1)]+=p[i*N+j]*wi*wj;return norm(z)}
function item(b){const d=clamp(Number(b.d)||1,1,6),n=clamp(Number(b.n)||5,5,12),w=Math.max(n,Number(b.w)||n);return {d,n,w,al:.85+.12*d,as:.45+.11*(n-5),b:.8*(d-3)+.25*(n-8)+.30*Math.log(1+w/n)-.35}}
function probs(b){const x=item(b);return Array.from({length:K},(_,i)=>sig(x.al*grid[Math.floor(i/N)]+x.as*grid[i%N]-x.b))}
const entropy=p=>-p.reduce((s,x)=>s+(x>0?x*Math.log(x):0),0);
const h=p=>p<=0||p>=1?0:-p*Math.log(p)-(1-p)*Math.log(1-p);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function stats(p){const marg=[Array(N).fill(0),Array(N).fill(0)];p.forEach((x,i)=>{marg[0][Math.floor(i/N)]+=x;marg[1][i%N]+=x});const quant=(a,q)=>{let z=0;for(let i=0;i<N;i++){z+=a[i];if(z>=q)return grid[i]}return grid[N-1]};return marg.map(a=>({mean:dot(a,grid),lo:quant(a,.05),hi:quant(a,.95)}))}
function observe(s,b,won,lives,hints,boardId=null){const score=won?clamp((100*b.n+50*lives-25*hints)/(100*b.n+150),0,1):0,y=Number(won&&score>=.85),p=predict(s.p),q=probs(b),posterior=norm(p.map((v,i)=>v*(y?q[i]:1-q[i]))),effort=clamp(.50*Math.min(1,hints/5)+.30*(3-lives)/3+.20*(b.d-1)/5,0,1);
 const next={...s,p:posterior,t:s.t+1,wins:s.wins+Number(won),clean:s.clean+Number(won&&hints===0),maxD:won?Math.max(s.maxD,b.d):s.maxD,hints:s.hints+hints,form:.8*s.form+.2*score,load:.8*s.load+.2*effort};
 const [logic,scale]=stats(posterior);next.history=[...s.history,{t:next.t,d:b.d,n:b.n,w:b.w,score,y,won,hints,lives,pred:dot(p,q),logic,scale,form:next.form,load:next.load,target:boardId===null?null:s.plans?.[boardId]||null}].slice(-60);return next}
function sample(a,rng){let u=rng();for(let i=0;i<a.length;i++){u-=a[i];if(u<=0)return i}return a.length-1}
function policy(s,pool,rng=Math.random){const p=predict(s.p),uncertainty=entropy(p)/Math.log(K),wave=.08*Math.sin(2*Math.PI*s.t/8),losses=(()=>{let k=0;for(let i=s.history.length-1;i>=0&&!s.history[i].won;i--)k++;return k})(),target=clamp(.75+wave+.18*s.load+.15*(.8-s.form)+Math.min(.22,.08*losses),.60,.97),tau=.12+.22*uncertainty,explore=!losses&&rng()<.2,draw=explore?sample(p,rng):null,groups=new Map();
 for(const b of pool){if(!b||!Number.isInteger(b.n)||!Number.isInteger(b.d)||b.n<5||b.n>12||b.d<1||b.d>6)continue;const k=b.n+':'+b.d;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(Number(b.w)||b.n)}
 let items=[...groups.entries()].map(([k,ws])=>{const [n,d]=k.split(':').map(Number);ws.sort((a,b)=>a-b);return {n,d,w:ws[Math.floor(ws.length/2)]}}).sort((a,b)=>a.d-b.d||a.n-b.n);if(s.t<2&&items.some(b=>b.n<=7&&b.d<=2))items=items.filter(b=>b.n<=7&&b.d<=2);
 if(losses&&s.history.length){const last=s.history.at(-1),step=Math.min(3,losses),maxD=Math.max(1,last.d-step),maxN=Math.max(5,last.n-(losses>=2?1:0));const easier=items.filter(b=>b.d<=maxD&&b.n<=maxN&&(b.d<last.d||b.n<last.n));const fallback=items.filter(b=>b.d<=last.d&&b.n<=last.n);if(easier.length)items=easier;else if(fallback.length)items=fallback;}
 if(!items.length)return null;
 const recent=s.history.slice(-3),rows=items.map(b=>{const q=probs(b),pred=dot(p,q),ig=Math.max(0,h(pred)-dot(p,q.map(h))),match=draw===null?pred:q[draw],div=1-recent.filter(x=>x.n===b.n&&x.d===b.d).length/Math.max(1,recent.length),cost=s.load*(.6*(b.n-5)/7+.4*(b.d-1)/5),u=-4*(match-target)**2+.8*ig+.16*div-.45*cost;return {...b,pred,ig,u}});
 const peak=Math.max(...rows.map(x=>x.u)),weights=rows.map(x=>Math.exp((x.u-peak)/tau)),z=sum(weights);rows.forEach((x,i)=>x.prob=weights[i]/z);const chosen=rows[sample(rows.map(x=>x.prob),rng)];return {target:{n:chosen.n,d:chosen.d,w:chosen.w},pred:chosen.pred,q:target,tau,explore,uncertainty,rows}}
function recordPlan(s,plan,actual,boardId){return {...s,plans:{...s.plans,[boardId]:plan.target},last:{target:plan.target,actual:{n:actual.n,d:actual.d,w:actual.w},q:plan.q,pred:plan.pred,tau:plan.tau,explore:plan.explore,uncertainty:plan.uncertainty,rows:plan.rows}}}
// Shared by the dashboard and both handbook simulations.
const navy=[25,43,73],gold=[245,218,131];
function heatColor(t){
 return 'rgb('+navy.map((v,k)=>Math.round(v+(gold[k]-v)*t)).join(',')+')'
}
function heatKey(tr){
 return '<div class="adaptiveColorKey"><span>'+tr('Less likely','เป็นไปได้น้อย')+'</span><i aria-hidden="true" style="background:linear-gradient(90deg,'+heatColor(0)+','+heatColor(1)+')"></i><span>'+tr('More likely','เป็นไปได้มาก')+'</span></div>'
}
function drawHeat(canvas,p){
 const c=canvas.getContext('2d'),peak=Math.max(...p);
 if(!c||!peak)return;
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   c.fillStyle=heatColor(Math.sqrt(p[i*N+j]/peak));
   c.fillRect(j,N-1-i,1,1)
 }
}
root.MAIE={drawHeat,heatKey,N,grid,fresh,restore,predict,item,probs,entropy,stats,observe,policy,recordPlan};
if(typeof module!=='undefined')module.exports=root.MAIE;
})(typeof globalThis!=='undefined'?globalThis:this);
