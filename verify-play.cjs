// Run the shipped game script with headless DOM/audio stubs and real game state.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.slice(html.indexOf('<script>',html.indexOf('src="save-transfer.js"'))+8,html.lastIndexOf('</script>'));
const noop=()=>{},elements=new Map();
function element(){return {hidden:true,style:{setProperty:noop},dataset:{},classList:{toggle:noop,add:noop,remove:noop},addEventListener:noop,setAttribute:noop,append:noop,querySelectorAll:()=>[],replaceChildren:noop}}
const document={...element(),documentElement:element(),body:element(),createElement:element,
 getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)}};
let stored=null,writes=0,full=false;
const localStorage={getItem:()=>stored,setItem(k,v){if(full)throw Error('quota');writes++;stored=v}};
const g=require('./generator.js');
const context=vm.createContext({...g,MAIE:require('./adaptive.js'),MaFewSave:require('./save-transfer.js'),
 MaFewTheme:{get:()=> 'system',bind:noop},document,localStorage,assert,window:element(),navigator:{},
 setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,confirm:()=>true,
 console:{warn:(msg,e)=>assert.equal(e.message,"quota")},quota:v=>{full=v},writes:()=>writes,stored:()=>JSON.parse(stored)});
vm.runInContext(script,context);
vm.runInContext(`
 render=()=>{};tone=()=>{};openModes=()=>{modeVisits++};
 let modeVisits=0;
 const all=campaignIndices();
 const fullScore=roundScore();
 $('hint').onclick();assert.equal(roundScore(),fullScore-25);
 $('hintNext').onclick();hideHint();$('hint').onclick();
 assert.equal(hints,1);hideHint();
 const wrong=(level().s[0]+1)%level().n;
 markOnce(wrong);place(wrong);$('undo').onclick();
 assert.equal(lives,2);assert.equal(hints,1);assert.equal(roundScore(),fullScore-75);
 const real=JSON.stringify(currentState());
 $('sandboxBtn').onclick();place(wrong);markOnce(level().n);$('undo').onclick();
 $('sandboxBtn').onclick();assert.equal(JSON.stringify(currentState()),real);
 start(index);
 for(let d=1;d<=6;d++){
   const ids=tierIndices(d);
   go(ids[0]);
   for(let j=0;j<100;j++){
     assert.equal(index,ids[j]);assert.equal(labelSlot(index),j+1);
     const b=level();
     b.s.forEach((c,r)=>place(r*b.n+c));
     assert.ok(won&&completed.has(index));
     assert.equal(best[index],b.n*100+150);
     nextBoard();
   }
   assert.equal(modeVisits,d);
 }
 const first=all[0];
 go(first);
 const cell=level().s[0];
 place(cell);markOnce(level().n+1);
 lives=2;hints=1;save();
 const partial=JSON.stringify(currentState());
 go(all[1]);
 for(const i of all)if(i!==first)drawn.add(i);
 const before=writes();
 surprise();
 assert.equal(index,first);assert.equal(writes(),before+1);
 assert.equal(JSON.stringify(stored().state),partial);
 assert.equal(JSON.stringify(currentState()),partial);
 const api={puzzleKey,decodeBoard,regionConnected,uniquePuzzle};
 const imported=MaFewSave.validate(MaFewSave.wrap(stored()),fixedBoards,api,MAIE);
 assert.equal(imported.completed.length,600);
 assert.equal(JSON.stringify(imported.state),partial);
 const invalid=stored();invalid.state.cats=[-1];
 assert.throws(()=>MaFewSave.validate(MaFewSave.wrap(invalid),fixedBoards,api,MAIE));
 quota(true);save();assert.equal($('saveWarning').hidden,false);
 quota(false);save();assert.equal($('saveWarning').hidden,true);
 resetGroup(tierIndices(2));assert.equal(completed.size,500);
 assert.equal(JSON.stringify(currentState()),partial);
 resetAllGame();assert.equal(index,first);assert.equal(completed.size,0);
 assert.equal(best.length,0);assert.equal(drawn.size,0);assert.equal(recentAnswers.length,1);
 // Inject a known board only for the attempt lifecycle. Worker uniqueness is tested separately.
 levels[endlessStart]=level();go(endlessStart,'endless');
 for(let j=0;j<4;j++)place(wrong);
 assert.ok(failed);assert.equal(adaptive.t,1);assert.equal(adaptive.wins,0);
 start(index);level().s.forEach((c,r)=>place(r*level().n+c));
 assert.equal(adaptive.t,2);assert.equal(adaptive.wins,1);
 openAdaptive=()=>{};resetEndless();
 assert.equal(adaptive.t,0);assert.equal(levels.length,endlessStart);
 assert.equal(index,first);assert.equal(playMode,'campaign');
`,context);
console.log('600 wins, progression, replay resume, save transfer, quota warning and resets passed.');
// Simulate worker failures and cancellation, including late replies after a timeout.
vm.runInContext(`
 const jobs=new Map();
 let serial=0,instance,reason;
 Math.random=seededRandom(754);
 setTimeout=fn=>{jobs.set(++serial,fn);return serial};
 clearTimeout=id=>jobs.delete(id);
 function drain(){
   let budget=150;
   while(jobs.size){
     assert.ok(--budget>0);
     const [id,fn]=jobs.entries().next().value;
     jobs.delete(id);fn()
   }
 }
 class BrokenWorker{
   constructor(){if(reason==='offline')throw Error('unavailable');instance=this}
   postMessage(){
     if(reason==='empty')this.onmessage({data:{error:'budget'}});
     if(reason==='error')this.onerror()
   }
   terminate(){this.stopped=true}
 }
 this.Worker=BrokenWorker;
 const used=new Set(levels.map(solutionKey)),known=new Set(levels.map(b=>puzzleKey(b.n,b.b)));
 reason='empty';newEndless();$('genCancel').onclick();drain();
 assert.equal(index,first);assert.equal(levels.length,endlessStart);
 for(let k=0;k<12;k++){
   reason=['empty','timeout','offline','error'][k%4];
   newEndless();drain();
   assert.equal(index,endlessStart+k);
   assert.equal(worker,null);
   const b=level(),key=puzzleKey(b.n,b.b);
   assert.ok(!used.has(solutionKey(b))&&!known.has(key));
   assert.ok(uniquePuzzle(b.n,b.b,b.s));
   assert.equal(ratePuzzle(b.n,b.b,b.s,logicHint,techniqueStars).d,b.d);
   used.add(solutionKey(b));known.add(key);
   instance.onmessage({data:{board:encodeBoard(levels[0])}});
   assert.equal(level(),b);
   b.s.forEach((c,r)=>place(r*b.n+c));
   assert.ok(won);assert.equal(adaptive.t,k+1)
 }
 assert.equal(MaFewSave.validate(MaFewSave.wrap(stored()),fixedBoards,api,MAIE).index,index);
`,context);
console.log('Endless recovery, cancellation, stale messages and save validation passed.');
