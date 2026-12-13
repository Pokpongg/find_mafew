// Exercise the actual mode functions without DOM rendering or browser storage.
const fs=require('node:fs'),assert=require('node:assert/strict'),g=require('./generator.js');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,name),'utf8');
const src=read('index.html');
const part=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to,src.indexOf(from)));
const levels=JSON.parse(src.match(/const extraLevels=(.*);/)[1]).map(g.decodeBoard);
const test=Function('levels','decodeBoard','assert',`
 const saved={},MAIE={restore:()=>null};
 ${part('const campaignSeed=', 'if(saved.campaignRevision!==')}
 ${part('const legacyCount=', 'function visibleMode(')}
 let index=500;
 const completed=new Set();
 ${part('function surpriseHistory(', 'function rememberAnswer()')}
 ${src.match(/function rememberAnswer.*$/m)[0]}
 function level(){return levels[index]}
 ${part('function randomPick(', 'function generateFor(')}
 ${part('function surprise(){','function newEndless(')}
 function go(i){index=i}
 const all=campaignIndices();
 assert.equal(new Set(all).size,600);
 assert.equal(new Set(all.map(i=>answerKey(levels[i]))).size,600);
 const s={campaignRevision:'diversity-20261213-c',index:uniqueAnswerIds[0],completed:all,best:Array(1100).fill(10),levelStates:{500:{},[uniqueAnswerIds[0]]:{}}};
 migrateCampaignDiversity(s);
 assert.equal(s.completed.length,331);
 assert.deepEqual(Object.keys(s.levelStates),['500']);
 assert.equal(s.best[s.index],null);
 assert.equal(s.state.won,false);
 for(let round=0;round<2;round++){
   const ids=new Set();
   for(let i=0;i<600;i++){surprise();ids.add(index)}
   assert.equal(ids.size,600);
   assert.equal(surpriseHistory([...drawn]).size,600);
   all.forEach(i=>completed.add(i));
 }
 completed.delete(541);surprise();assert.equal(index,541);
`);
test(levels,g.decodeBoard,assert);
console.log('Campaign, save migration and two Surprise cycles passed.');
const worker={},pool=levels.map(g.encodeBoard),existing=levels.map(b=>g.puzzleKey(b.n,b.b));
Function('self','importScripts',read('generator.js')+'\n'+read('puzzle-worker.js'))(worker,()=>{});
for(let d=1;d<=6;d++){
 let result;
 worker.postMessage=m=>{if(!m.attempt)result=m};
 worker.onmessage({data:{pool,existing,tier:0,seed:101+d,target:{n:[0,5,7,8,10,11,12][d],d,w:30}}});
 assert.ok(result?.board,result?.error);
 const a=g.decodeBoard(result.board),k=g.puzzleKey(a.n,a.b);
 assert.ok(!pool.some(x=>x[2]===result.board[2])&&!existing.includes(k));
 assert.ok(g.uniquePuzzle(a.n,a.b,a.s));
 existing.push(k);pool.push(result.board);
 console.log('Endless target',d,'verified',a.n,a.d);
}
// Regression for low-star, large targets that previously exhausted the random search.
for(const seed of [100,102,103,104,105]){
 let result;
 worker.postMessage=m=>{if(!m.attempt)result=m};
 worker.onmessage({data:{pool,existing,tier:0,seed,target:{n:12,d:2,w:20}}});
 assert.ok(result?.board,result?.error);
 const a=g.decodeBoard(result.board),key=g.puzzleKey(a.n,a.b);
 assert.ok(!pool.some(x=>x[2]===result.board[2])&&!existing.includes(key));
 assert.ok(g.uniquePuzzle(a.n,a.b,a.s));
 existing.push(key);pool.push(result.board);
}
console.log('Five large low-star regression seeds passed.');
