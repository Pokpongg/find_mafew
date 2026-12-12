/* Portable, versioned save format. Import is validation-only until the caller commits it. */
(function(root){
'use strict';
const LIMIT=8*1024*1024,FORMAT='mafew-save',VERSION=1,START=1100;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),num=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b,int=(x,a,b)=>Number.isInteger(x)&&num(x,a,b);
function need(ok,msg){if(!ok)throw Error(msg)}
function wrap(state){return {format:FORMAT,version:VERSION,campaign:'campaign-v3',savedAt:new Date().toISOString(),state}}
function validate(envelope,fixed,api,M){
 need(obj(envelope)&&envelope.format===FORMAT&&envelope.version===VERSION&&envelope.campaign==='campaign-v3','Unsupported save format or campaign version');
 const s=envelope.state;need(obj(s)&&obj(s.generated)&&obj(s.levelStates)&&Array.isArray(s.best)&&Array.isArray(s.completed),'Missing save data');
 const boards=fixed.slice(),generated={},seen=new Set(fixed.filter(Boolean).map(b=>api.puzzleKey(b.n,b.b)));
 const pairs=Object.entries(s.generated);need(pairs.length<=5000,'Too many generated boards');
 for(const [key,raw] of pairs){
  const i=Number(key);need(String(i)===key&&int(i,START,99999)&&Array.isArray(raw)&&raw.length===5,'Invalid Endless board ID');
  const [n,b,ans,d,w]=raw;need(int(n,5,12)&&typeof b==='string'&&b.length===n*n&&typeof ans==='string'&&ans.length===n&&/^[0-9a-b]+$/.test(b)&&/^[0-9a-b]+$/.test(ans)&&int(d,1,6)&&int(w,n,100000),'Invalid generated board');
  const board=api.decodeBoard(raw);need(board.b.every(k=>k<n)&&board.s.every(c=>c<n),'Board values out of range');
  const k=api.puzzleKey(n,board.b);need(!seen.has(k)&&Array.from({length:n},(_,j)=>api.regionConnected(n,board.b,j)).every(Boolean)&&api.uniquePuzzle(n,board.b,board.s),'Invalid or duplicate generated puzzle');
  seen.add(k);boards[i]=board;generated[i]=raw.slice();
 }
 const exists=i=>int(i,0,99999)&&!!boards[i];
 need(exists(s.index)&&int(s.unlocked,0,99999)&&s.best.length<=100000,'Invalid level index');
 const validMode=s.index>=START?'endless':s.index<500?'legacy':null;need(validMode?s.playMode===validMode:['campaign','surprise'].includes(s.playMode),'Invalid game mode');
 function attempt(x,i){need(obj(x)&&exists(i)&&Array.isArray(x.cats)&&Array.isArray(x.marks)&&int(x.lives,0,3)&&int(x.hints,0,1000000),'Invalid attempt');const b=boards[i],cell=v=>int(v,0,b.n*b.n-1);need(x.cats.every(v=>cell(v)&&b.s[Math.floor(v/b.n)]===v%b.n)&&x.marks.every(cell)&&new Set(x.cats).size===x.cats.length&&new Set(x.marks).size===x.marks.length&&x.cats.every(v=>!x.marks.includes(v)),'Invalid attempt cells');const won=x.cats.length===b.n,failed=!won&&x.lives===0;return {cats:x.cats.slice(),marks:x.marks.slice(),lives:x.lives,hints:x.hints,won,failed}}
 const levelStates={};for(const [key,x] of Object.entries(s.levelStates)){const i=Number(key);need(String(i)===key&&exists(i),'Unknown saved board');levelStates[i]=attempt(x,i)}
 const state=attempt(s.state,s.index);levelStates[s.index]=state;
 const best=[];for(let i=0;i<s.best.length;i++)if(s.best[i]!=null){need(exists(i)&&int(s.best[i],0,100*boards[i].n+150),'Invalid best score');best[i]=s.best[i]}
 need(s.completed.every(exists)&&new Set(s.completed).size===s.completed.length,'Invalid completion list');
 const completed=[...new Set([...s.completed,...Object.keys(levelStates).map(Number).filter(i=>levelStates[i].won)])];
 const ad=s.adaptive;need(obj(ad)&&ad.v===1&&Array.isArray(ad.p)&&ad.p.length===M.N*M.N&&ad.p.every(v=>num(v,0,1))&&Math.abs(ad.p.reduce((z,v)=>z+v,0)-1)<1e-6,'Invalid adaptive posterior');
 for(const k of ['t','wins','clean','hints'])need(int(ad[k],0,1000000000),'Invalid adaptive counter');
 need(ad.clean<=ad.wins&&ad.wins<=ad.t&&int(ad.maxD,0,6)&&num(ad.form,0,1)&&num(ad.load,0,1)&&Array.isArray(ad.history)&&ad.history.length<=60&&ad.history.length<=ad.t,'Invalid adaptive summary');
 const meta=x=>{need(obj(x)&&int(x.n,5,12)&&int(x.d,1,6)&&int(x.w,x.n,100000),'Invalid adaptive board metadata');return {n:x.n,d:x.d,w:x.w}};
 const stat=x=>{need(obj(x)&&num(x.mean,-3.000001,3.000001)&&num(x.lo,-3.000001,3.000001)&&num(x.hi,-3.000001,3.000001)&&x.lo<=x.hi,'Invalid skill interval');return {mean:x.mean,lo:x.lo,hi:x.hi}};
 const history=ad.history.map(x=>{const b=meta(x);need(int(x.t,1,ad.t)&&num(x.score,0,1)&&int(x.y,0,1)&&typeof x.won==='boolean'&&int(x.hints,0,1000000)&&int(x.lives,0,3)&&num(x.pred,0,1)&&num(x.form,0,1)&&num(x.load,0,1),'Invalid adaptive history');return {...b,t:x.t,score:x.score,y:x.y,won:x.won,hints:x.hints,lives:x.lives,pred:x.pred,logic:stat(x.logic),scale:stat(x.scale),form:x.form,load:x.load,target:x.target==null?null:meta(x.target)}});
 let last=null;if(ad.last!=null){const x=ad.last;need(obj(x)&&num(x.q,0,1)&&num(x.pred,0,1)&&num(x.tau,0,1)&&num(x.uncertainty,0,1.000001)&&typeof x.explore==='boolean'&&Array.isArray(x.rows)&&x.rows.length>0&&x.rows.length<=48,'Invalid adaptive policy');const rows=x.rows.map(y=>{const b=meta(y);need(num(y.pred,0,1)&&num(y.ig,0,1)&&num(y.u,-10,10)&&num(y.prob,0,1),'Invalid policy row');return {...b,pred:y.pred,ig:y.ig,u:y.u,prob:y.prob}});need(Math.abs(rows.reduce((z,y)=>z+y.prob,0)-1)<1e-6,'Invalid policy probabilities');last={target:meta(x.target),actual:meta(x.actual),q:x.q,pred:x.pred,tau:x.tau,explore:x.explore,uncertainty:x.uncertainty,rows}}
 const plans={};need(ad.plans==null||obj(ad.plans),'Invalid adaptive plans');for(const [key,x] of Object.entries(ad.plans||{})){const i=Number(key);need(String(i)===key&&i>=START&&exists(i),'Unknown adaptive board');plans[i]=meta(x)}
 const adaptive=M.restore({v:1,p:ad.p.slice(),t:ad.t,wins:ad.wins,clean:ad.clean,hints:ad.hints,maxD:ad.maxD,form:ad.form,load:ad.load,history,last,plans});
 return {index:s.index,unlocked:Math.min(s.unlocked,boards.length-1),best,completed,generated,levelStates,state,playMode:s.playMode,adaptive,lang:s.lang==='th'?'th':'en',sound:s.sound!==false,music:s.music!==false,auto:s.auto===true,highContrast:s.highContrast===true,regionNumbers:s.regionNumbers===true,theme:['system','light','dark'].includes(s.theme)?s.theme:'system'};
}
root.MaFewSave={LIMIT,wrap,validate};if(typeof module!=='undefined')module.exports=root.MaFewSave;
})(typeof globalThis!=='undefined'?globalThis:this);
