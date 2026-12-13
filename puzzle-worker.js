importScripts('generator.js');
const colorNames=['Orange','Leaf green','Sky blue','Violet','Pink','Yellow','Teal','Coral red','Slate blue','Magenta','Olive','Gray'];
const thaiColors=['ส้ม','เขียวใบไม้','ฟ้า','ม่วง','ชมพู','เหลือง','เขียวอมฟ้า','แดงปะการัง','น้ำเงิน','ม่วงแดง','เขียวมะกอก','เทา'];
function localGroup(s){return s.replace(/row (\d+)/gi,'แถว $1').replace(/column (\d+)/gi,'คอลัมน์ $1').replace(/region (\d+) \(([^)]+)\)/gi,(_,n,c)=>'พื้นที่สี '+n+' ('+(thaiColors[colorNames.indexOf(c)]||c)+')')}
function thaiHintBody(s){
 const g=localGroup;
 const rules=[
 [/^Your current marks lead to a contradiction\.$/,'กากบาทที่มีอยู่ทำให้เกิดข้อขัดแย้ง'],
 [/^Recheck your crosses or use Undo\. No marks were changed\.$/,'ตรวจสอบกากบาทอีกครั้งหรือกดย้อนกลับ ระบบยังไม่ได้เปลี่ยนกากบาทใด ๆ'],
 [/^There is no valid completion with all the current crosses\. At least one exclusion needs reviewing\. Try Undo or remove uncertain crosses; no answer has been revealed\.$/,'เมื่อใช้กากบาททั้งหมดที่มี จะไม่สามารถแก้โจทย์ได้ตามกติกา ควรตรวจสอบอย่างน้อยหนึ่งช่อง ลองย้อนกลับหรือลบกากบาทที่ไม่แน่ใจ ระบบไม่ได้เปิดเผยเฉลย'],
 [/^Could not fully verify your current crosses within the search limit\.$/,'ยังตรวจสอบกากบาททั้งหมดไม่ได้ภายในขีดจำกัดการค้นหา'],
 [/^(R\d+C\d+) can be crossed out because the confirmed cat at (R\d+C\d+) is in the same (row|column|color region)\.$/,(_,a,b,c)=>a+' กากบาทได้ เพราะแมวที่ยืนยันแล้วใน '+b+' อยู่'+({'row':'แถว','column':'คอลัมน์','color region':'พื้นที่สี'})[c]+'เดียวกัน'],
 [/^(R\d+C\d+) can be crossed out because the confirmed cat at (R\d+C\d+) touches this square, including diagonally\.$/,(_,a,b)=>a+' กากบาทได้ เพราะอยู่ติดกับแมวที่ยืนยันแล้วใน '+b+' (รวมแนวทแยง)'],
 [/^Every row, column and color has exactly one cat, and cats cannot touch\.$/,'แต่ละแถว คอลัมน์ และสีต้องมีแมวหนึ่งตัว และแมวห้ามอยู่ติดกัน'],
 [/^(.+) still needs one cat\. All other squares are crossed out or blocked by confirmed cats\. (R\d+C\d+) is the only remaining candidate\.$/,(_,x,a)=>g(x)+' ยังต้องมีแมวหนึ่งตัว ช่องอื่นถูกกากบาทหรือขัดกับแมวที่ยืนยันแล้ว จึงเหลือเพียง '+a+' เท่านั้น'],
 [/^All possible cats in (.+?) \((R\d+C\d+.*?)\) lie in (.+?)\. One of them must be the cat, so (.+?) cannot contain another cat outside (.+?)\. Cross out (R\d+C\d+)\.$/,(_,x,c,o,o2,x2,a)=>'ช่องที่เป็นไปได้ทั้งหมดของ'+g(x)+' ('+c+') อยู่ใน'+g(o)+' หนึ่งช่องต้องเป็นแมว ดังนั้น'+g(o2)+' จะมีแมวอีกตัวนอก'+g(x2)+' ไม่ได้ จึงกากบาท '+a],
 [/^(.+?) needs a cat at one of (.+?)\. (R\d+C\d+) conflicts with every one of those candidates \(same row, column, color, or touching\)\. Whichever candidate is correct, (R\d+C\d+) must be empty\.$/,(_,x,c,a,b)=>g(x)+' ต้องมีแมวในหนึ่งช่องจาก '+c+' แต่ '+a+' ขัดกับทุกตัวเลือก (แถว คอลัมน์ สี หรืออยู่ติดกัน) ไม่ว่าแมวจะอยู่ช่องใด '+b+' ต้องว่าง'],
 [/^(.+?) each need one cat, and all their candidates fit inside exactly (\d+) distinct units: (.+?)\. Those \d+ units are reserved for these cats\. (R\d+C\d+) lies outside the source units and cannot contain a cat\.$/,(_,x,k,d,a)=>g(x)+' ต้องมีแมวกลุ่มละหนึ่งตัว และตัวเลือกทั้งหมดอยู่ใน '+k+' กลุ่มพอดี ได้แก่ '+g(d)+' กลุ่มเหล่านี้จึงถูกจองไว้สำหรับแมวชุดนี้ '+a+' อยู่นอกกลุ่มต้นทาง จึงมีแมวไม่ได้'],
 [/^Assume (R\d+C\d+) contains a cat\.$/,(_,a)=>'สมมติว่า '+a+' มีแมว'],
 [/^Assume (R\d+C\d+) is empty\.$/,(_,a)=>'สมมติว่า '+a+' ว่าง'],
 [/^(R\d+C\d+) must contain a cat: it is the only square left in (.+)\.$/,(_,a,x)=>a+' ต้องมีแมว เพราะเป็นช่องเดียวที่เหลือใน'+g(x)],
 [/^(R\d+C\d+) is both a cat and excluded\.$/,(_,a)=>a+' ถูกกำหนดให้ทั้งมีแมวและเป็นช่องว่างพร้อมกัน'],
 [/^(R\d+C\d+) and (R\d+C\d+) cannot both contain cats\.$/,(_,a,b)=>a+' และ '+b+' มีแมวพร้อมกันไม่ได้'],
 [/^(.+) has no possible cat square left\.$/,(_,x)=>g(x)+' ไม่เหลือช่องที่วางแมวได้เลย'],
 [/^This is impossible, so (R\d+C\d+) must be empty\.$/,(_,a)=>'เกิดข้อขัดแย้ง ดังนั้น '+a+' ต้องว่าง'],
 [/^This is impossible, so (R\d+C\d+) must contain a cat\.$/,(_,a)=>'เกิดข้อขัดแย้ง ดังนั้น '+a+' ต้องมีแมว'],
 [/^Try assuming (R\d+C\d+) contains a cat in Sandbox\. A bounded logical search checked (\d+) branch(?:es)? under that assumption: every possible completion violates at least one rule\. Therefore this square must be empty\.$/,(_,a,k)=>'ลองสมมติว่า '+a+' มีแมวในโหมดทดลอง การค้นหาเชิงตรรกะตรวจสอบ '+k+' กรณีภายใต้สมมติฐานนี้แล้ว ทุกทางที่เป็นไปได้ขัดกับกติกาอย่างน้อยหนึ่งข้อ ช่องนี้จึงต้องว่าง'],
 [/^This proof needs branching beyond a short forced-move chain\. No stored answer was used\.$/,'การพิสูจน์นี้ต้องแยกหลายกรณี ไม่สามารถอธิบายด้วยการบังคับช่องต่อเนื่องสั้น ๆ ได้ และไม่ได้อ่านเฉลยที่บันทึกไว้'],
 [/^No short, verified deduction was found within the search limit\. Try a candidate in Sandbox and look for a row, column, or color region with no remaining square\. No answer was revealed\.$/,'ยังไม่พบข้อสรุปสั้น ๆ ที่ยืนยันได้ภายในขีดจำกัดการค้นหา ลองสมมติในโหมดทดลอง แล้วดูว่ามีแถว คอลัมน์ หรือสีใดไม่เหลือช่องวางแมวหรือไม่ ระบบไม่ได้เปิดเผยเฉลย']
 ];
 return s.split('\n').map(line=>{for(const [re,out] of rules){if(re.test(line))return line.replace(re,out)}return line}).join('\n');
}
// Use the canonical English deduction, so the guides are identical in Thai and English.

function logicHint(n,b,confirmed,crosses,autoMark=false){
 const N=n*n,ids=Array.from({length:N},(_,i)=>i),row=i=>Math.floor(i/n),col=i=>i%n,at=i=>'R'+(row(i)+1)+'C'+(col(i)+1);
 const groups=[...Array.from({length:n},(_,k)=>({name:'row '+(k+1),cells:ids.filter(i=>row(i)===k)})),...Array.from({length:n},(_,k)=>({name:'column '+(k+1),cells:ids.filter(i=>col(i)===k)})),...Array.from({length:n},(_,k)=>({name:'region '+(k+1)+' ('+colorNames[k]+')',cells:ids.filter(i=>b[i]===k)}))];
 const conflict=(i,j)=>i!==j&&(row(i)===row(j)||col(i)===col(j)||b[i]===b[j]||(Math.abs(row(i)-row(j))<=1&&Math.abs(col(i)-col(j))<=1));
 const peers=ids.map(i=>new Set(ids.filter(j=>conflict(i,j))));
 const known=new Set(confirmed),excluded=new Set(crosses);
 const open=groups.filter(g=>!g.cells.some(i=>known.has(i)));
 const candidates=ids.filter(i=>!known.has(i)&&!excluded.has(i)&&![...known].some(j=>peers[i].has(j)));
 const available=new Set(candidates);
 const opts=open.map(g=>({...g,list:g.cells.filter(i=>available.has(i))}));
 const result=(kind,target,title,body,context=[],units=[],targets=target>=0?[target]:[],bodyTh=null)=>({kind,target,title,body,context,units,targets,bodyTh});
 const unit=g=>groups.findIndex(x=>x.name===g.name);
 const unitTh=g=>localGroup(g.name);
 let noteTh='';
 const batch=(targets,title,en,th,context=[],units=[])=>result('cross',targets[0],title,en,context,units,targets,th);
 const countText=a=>a.length===1?'the outlined square':'all '+a.length+' outlined squares';
 const countTh=a=>'ช่องกรอบแดง'+(a.length>1?'ทั้ง '+a.length+' ช่อง':'');
 const noMove=(title,body,context=[])=>result('review',-1,title,body,context);
 const listText=a=>a.map(at).join(', ');
 // Partition the actual candidate conflicts rather than listing every possible rule.
 function coordinateList(a){
   const sorted=[...a].sort((i,j)=>i-j),runs=[];
   for(const i of sorted){const last=runs.at(-1);if(last&&((row(i)===row(last.at(-1))&&i===last.at(-1)+1)||(col(i)===col(last.at(-1))&&i===last.at(-1)+n))&&(last.length===1||i-last.at(-1)===last[1]-last[0]))last.push(i);else runs.push([i])}
   return runs.map(r=>r.length>2?at(r[0])+'–'+at(r.at(-1)):r.map(at).join(', ')).join(', ');
 }
 function commonPeerExplanation(g,targets){
   const pages=[{en:g.name[0].toUpperCase()+g.name.slice(1)+' must have one cat in the white-framed squares.',th:unitTh(g)+' ต้องมีแมวหนึ่งตัวในช่องกรอบขาว',context:g.list,targets:[],units:[unit(g)]}];
   const groupsByReason=new Map();
   for(const i of targets){
     const split=[[],[],[],[]];
     for(const j of g.list){
       // Prefer color, then touching, then row or column. Every candidate is assigned exactly one real conflict.
       const k=b[i]===b[j]?0:Math.abs(row(i)-row(j))<=1&&Math.abs(col(i)-col(j))<=1?1:row(i)===row(j)?2:3;
       split[k].push(j);
     }
     const sig=JSON.stringify(split);
     if(!groupsByReason.has(sig))groupsByReason.set(sig,{targets:[],split});
     groupsByReason.get(sig).targets.push(i);
   }
   const en=[g.name[0].toUpperCase()+g.name.slice(1)+' needs one cat in the white-framed squares.'],th=[unitTh(g)+' ต้องมีแมวหนึ่งตัวในช่องกรอบขาว'];
   for(const {targets:ts,split} of groupsByReason.values()){
     en.push('To exclude '+coordinateList(ts)+':');th.push('เหตุผลที่กากบาท '+coordinateList(ts)+' ได้:');
     const rulesEn=['same '+colorNames[b[ts[0]]].toLowerCase()+' region','touching, including diagonally','same row','same column'];
     const rulesTh=['พื้นที่สีเดียวกัน ('+thaiColors[b[ts[0]]]+')','อยู่ติดกัน (รวมแนวทแยง)','แถวเดียวกัน','คอลัมน์เดียวกัน'];
     // Different target colors cannot share a nonempty same-region partition.
     for(let k=0;k<4;k++){if(!split[k].length)continue;en.push('• '+coordinateList(split[k])+': '+rulesEn[k]+'.');th.push('• '+coordinateList(split[k])+': '+rulesTh[k]);pages.push({en:'If the cat is in a white-framed square, the red-framed '+(ts.length===1?'square conflicts':'squares conflict')+' with it: '+rulesEn[k]+'.',th:'ถ้าแมวอยู่ในช่องกรอบขาว ช่องกรอบแดงจะขัดกับกติกา: '+rulesTh[k],context:split[k],targets:ts,units:[unit(g)],examining:true})}
   }
   en.push('Every possible cat position is covered, so cross out '+countText(targets)+'.');th.push('ไม่ว่าแมวจะอยู่ช่องใดในกรอบขาว กากบาท'+countTh(targets)+' ได้ทั้งหมด');
   pages.push({en:'Every possible cat position is covered. Cross out '+countText(targets)+'.',th:'ไม่ว่าแมวจะอยู่ช่องใด กากบาท'+countTh(targets)+' ได้ทั้งหมด',context:g.list,targets,units:[unit(g)],conclusion:true});if(note)pages.push({en:note.trim(),th:noteTh.trim(),context:g.list,targets,units:[unit(g)],conclusion:true});return {en:en.join('\n')+note,th:th.join('\n')+noteTh,pages};
 }
 // Exact-one propagation; each forced placement has a human-readable reason.
 function propagate(yes,no){
   const trace=[],steps=[],y=new Set(yes),x=new Set(no);
   for(;;){
     for(const i of y){if(x.has(i))return {bad:at(i)+' is both a cat and excluded.',trace,steps,conflictCells:[i],y,x};for(const j of peers[i]){if(y.has(j))return {bad:at(i)+' and '+at(j)+' cannot both contain cats.',trace,steps,conflictCells:[i,j],y,x};x.add(j)}}
     let forced=null;
     for(const g of groups){
       if(g.cells.some(i=>y.has(i)))continue;
       const a=g.cells.filter(i=>!x.has(i));
       if(!a.length)return {bad:g.name+' has no possible cat square left.',trace,steps,failedUnit:unit(g),conflictCells:g.cells,y,x};
       if(a.length===1&&!forced)forced={i:a[0],g};
     }
     if(!forced)return {bad:null,trace,steps,y,x};
     y.add(forced.i);steps.push({cell:forced.i,unit:unit(forced.g)});trace.push(at(forced.i)+' must contain a cat: it is the only square left in '+forced.g.name+'.');
   }
 }
 // Bounded independent feasibility check. Unknown never counts as impossible.
 let nodes=0;const limit=4500;
 function search(yes,no){
   if(++nodes>limit)return 0;
   const p=propagate(yes,no);if(p.bad)return -1;if(p.y.size===n)return 1;
   let branch=null;
   for(const g of groups){if(g.cells.some(i=>p.y.has(i)))continue;const a=g.cells.filter(i=>!p.x.has(i));if(!branch||a.length<branch.length)branch=a}
   if(!branch||!branch.length)return -1;
   let unknown=false;
   for(const i of branch){const v=search(new Set([...p.y,i]),p.x);if(v===1)return 1;if(v===0)unknown=true}
   return unknown?0:-1;
 }
 // Diagnose inconsistent player crosses without consulting the stored solution.
 function reviewHint(p){
   const forced=p?.steps||[],failure=p?.conflictCells||[],failedUnit=p?.failedUnit;
   const relatedUnits=[...new Set([...forced.map(s=>s.unit),...(Number.isInteger(failedUnit)?[failedUnit]:[])])];
   const relevant=new Set([...failure,...relatedUnits.flatMap(u=>groups[u].cells)]);
   // Crosses already blocked by a confirmed cat cannot cause an erroneous exclusion.
   const suspect=[...excluded].filter(i=>!known.has(i)&&![...known].some(j=>peers[j].has(i)));
   const ranked=[...suspect].sort((a,b)=>Number(relevant.has(b))-Number(relevant.has(a))||a-b);
   // A verified single-mark repair is stronger evidence than a local contradiction.
   // Use a shared bounded budget and never interpret an unfinished search as impossible.
   nodes=0;let repair=null;
   for(const i of ranked){if(nodes>=limit)break;const trial=new Set(excluded);trial.delete(i);if(search(known,trial)===1){repair=i;break}}
   const checks=repair!==null?[repair]:ranked.filter(i=>relevant.has(i));
   if(!checks.length&&repair===null)checks.push(...ranked);
   let en=['Your current crosses lead to a contradiction.'],th=['กากบาทที่มีอยู่ทำให้เกิดข้อขัดแย้ง'];
   for(const s of forced){en.push('• '+at(s.cell)+' is forced: it is the only square left in '+groups[s.unit].name+'.');th.push('• '+at(s.cell)+' ถูกบังคับให้มีแมว เพราะเหลือช่องเดียวใน'+unitTh(groups[s.unit]));}
   if(Number.isInteger(failedUnit)){en.push('• '+groups[failedUnit].name+' has no possible cat square left (red conflict frame).');th.push('• '+unitTh(groups[failedUnit])+' ไม่เหลือช่องวางแมวเลย (กรอบแดงจุดขัดแย้ง)');}
   else if(p?.bad){en.push(p.bad);th.push(thaiHintBody(p.bad))}
   else{en.push('No valid completion exists with these crosses.');th.push('ไม่สามารถแก้โจทย์ได้ตามกติกาด้วยกากบาทชุดนี้')}
   if(repair!==null){en.unshift('Review '+at(repair)+': removing this orange-framed cross restores a valid completion.');th.unshift('ตรวจสอบ '+at(repair)+': เมื่อลบกากบาทกรอบส้มช่องนี้ กระดานจะกลับมามีทางแก้ที่ถูกกติกา');}
   else if(checks.length){en.push('Inspect the orange-framed crosses. At least one player cross is inconsistent; the frames are review candidates, not proof that each is wrong.');th.push('ลองตรวจสอบกากบาทกรอบส้ม อย่างน้อยหนึ่งกากบาทขัดกับโจทย์ แต่กรอบเหล่านี้เป็นเพียงช่องให้ทบทวน ไม่ได้แปลว่าผิดทุกช่อง');}
   else{en.push('Recheck your board or use Undo.');th.push('ตรวจสอบกระดานหรือกดย้อนกลับ')}
   const tip=result('review',-1,'Review your crosses',en.join('\n'),forced.map(s=>s.cell),relatedUnits,[],th.join('\n'));
   tip.review={checks,forced:forced.map(s=>s.cell),failure,failedUnit,repair};
   tip.pages=[];
   if(repair!==null)tip.pages.push({en:'Remove the orange-framed cross at '+at(repair)+'. This restores a valid completion.',th:'ลบกากบาทกรอบส้มที่ '+at(repair)+' แล้วกระดานจะกลับมามีทางแก้',context:[],targets:[],units:[],review:{checks:[repair],forced:[],failure:[]}});
   for(const s of forced)tip.pages.push({en:at(s.cell)+' is forced: it is the only square left in '+groups[s.unit].name+'.',th:at(s.cell)+' ถูกบังคับให้มีแมว เพราะเหลือช่องเดียวใน'+unitTh(groups[s.unit]),context:[s.cell],targets:[],units:[s.unit],review:{checks:[],forced:[s.cell],failure:[]}});
   if(Number.isInteger(failedUnit))tip.pages.push({en:groups[failedUnit].name+' has no possible cat square left. See the red frames.',th:unitTh(groups[failedUnit])+' ไม่เหลือช่องวางแมวเลย ดูกรอบแดง',context:[],targets:[],units:[failedUnit],review:{checks:[],forced:[],failure,failedUnit}});
   else if(p?.bad)tip.pages.push({en:p.bad,th:thaiHintBody(p.bad),context:[],targets:[],units:[],review:{checks:[],forced:[],failure}});
   else tip.pages.push({en:'No valid completion exists with these crosses.',th:'ไม่สามารถแก้โจทย์ได้ตามกติกาด้วยกากบาทชุดนี้',context:[],targets:[],units:[]});
   if(repair===null)tip.pages.push({en:checks.length?'Review the orange-framed crosses. At least one is wrong; not necessarily every candidate.':'Recheck the board or use Undo.',th:checks.length?'ตรวจสอบกากบาทกรอบส้ม อย่างน้อยหนึ่งกากบาทผิด แต่ไม่ได้แปลว่าผิดทุกช่อง':'ตรวจสอบกระดานหรือกดย้อนกลับ',context:[],targets:[],units:[],review:{checks,forced:[],failure:[]}});
   else if(tip.pages.length>1)tip.pages.push({...tip.pages[0]});
   return tip;
 }
 const base=propagate(known,excluded);
 if(base.bad)return reviewHint(base);
 const feasibility=search(known,excluded);
 if(feasibility===-1)return reviewHint(null);
 const note=feasibility===0?'\nCould not fully verify your current crosses within the search limit.':'';
 noteTh=feasibility===0?'\nยังตรวจสอบกากบาททั้งหมดไม่ได้ภายในขีดจำกัดการค้นหา':'';
 // One reason, every remaining square it excludes.
 if(!autoMark){
   const choices=[];
   for(const j of known){
     for(const u of [row(j),n+col(j),2*n+b[j]]){
       const g=groups[u],targets=g.cells.filter(i=>!known.has(i)&&!excluded.has(i));
       if(targets.length)choices.push(batch(targets,'Elimination · confirmed cat',
         g.name[0].toUpperCase()+g.name.slice(1)+' already has a cat at '+at(j)+'. No other square in this group can contain a cat. Cross out '+countText(targets)+'.',
         unitTh(g)+' มีแมวแล้วที่ '+at(j)+' ช่องอื่นในกลุ่มนี้มีแมวไม่ได้ กากบาท'+countTh(targets)+' ได้เลย',[j],[u]));
     }
     const targets=ids.filter(i=>!known.has(i)&&!excluded.has(i)&&Math.abs(row(i)-row(j))<=1&&Math.abs(col(i)-col(j))<=1);
     if(targets.length)choices.push(batch(targets,'Elimination · confirmed cat','Cats cannot touch, even diagonally. The confirmed cat at '+at(j)+' blocks every neighboring square. Cross out '+countText(targets)+'.','แมวห้ามอยู่ติดกันแม้แนวทแยง แมวที่ '+at(j)+' จึงห้ามวางแมวในช่องรอบตัว กากบาท'+countTh(targets)+' ได้เลย',[j]));
   }
   if(choices.length)return choices.sort((a,b)=>b.targets.length-a.targets.length)[0];
 }
 for(const g of opts)if(g.list.length===1)return result('cat',g.list[0],'Only possible square',g.name[0].toUpperCase()+g.name.slice(1)+' still needs one cat. All other squares are crossed out or blocked by confirmed cats. '+at(g.list[0])+' is the only remaining candidate.'+note,g.cells,[unit(g)]);
 for(const g of opts){if(g.list.length<2)continue;
   for(const other of groups){if(other.name===g.name||!g.list.every(i=>other.cells.includes(i)))continue;
     const targets=candidates.filter(i=>other.cells.includes(i)&&!g.cells.includes(i));
     if(targets.length)return batch(targets,'Locked candidates','Every remaining candidate in '+g.name+' lies in '+other.name+'. That group must contain the cat from '+g.name+', so its other candidates cannot contain cats. Cross out '+countText(targets)+'.'+note,
       'ตัวเลือกทั้งหมดใน'+unitTh(g)+' อยู่ใน'+unitTh(other)+' แมวของกลุ่มแรกจึงต้องอยู่ในกลุ่มหลัง ช่องอื่นของกลุ่มหลังมีแมวอีกไม่ได้ กากบาท'+countTh(targets)+' ได้เลย'+noteTh,g.list,[unit(g),unit(other)]);
   }
   const targets=candidates.filter(i=>!g.cells.includes(i)&&g.list.every(j=>peers[i].has(j)));
   if(targets.length){const explanation=commonPeerExplanation(g,targets),tip=batch(targets,'Common-peer elimination',explanation.en,explanation.th,g.list,[unit(g)]);tip.pages=explanation.pages;return tip}
 }

 // Advanced combinatorial reasoning; no access to stored answers.
 const types=[opts.filter(g=>g.name.startsWith('row ')),opts.filter(g=>g.name.startsWith('column ')),opts.filter(g=>g.name.startsWith('region '))],keys=[row,col,i=>b[i]];
 const uniq=a=>[...new Set(a)],labels=(gs,th=false)=>gs.map(g=>th?unitTh(g):g.name).join(th?' และ ':', ');
 const page=(en,th,context=[],units=[],targets=[],conclusion=false)=>({en,th,context,units,targets,conclusion});
 function stepped(kind,targets,title,pages){
   const last=pages.at(-1);if(note){last.en+=note;last.th+=noteTh}
   const tip=result(kind,targets[0],title,pages.map(p=>p.en).join('\n'),uniq(pages.flatMap(p=>p.context)),uniq(pages.flatMap(p=>p.units)),targets,pages.map(p=>p.th).join('\n'));
   tip.pages=pages;return tip;
 }
 // Hall-tight subsets in all three pairwise matching projections.
 for(let k=2;k<n;k++)for(let a=0;a<3;a++)for(let d=0;d<3;d++){
   if(a===d)continue;const gs=types[a];if(gs.length<=k)continue;
   const masks=gs.map(g=>g.list.reduce((m,i)=>m|(1<<keys[d](i)),0));
   const pop=m=>{let c=0;while(m){m&=m-1;c++}return c};
   function combo(chosen,start,mask){
     if(chosen.length===k){
       if(pop(mask)!==k)return null;
       const source=chosen.map(j=>gs[j]),cells=uniq(source.flatMap(g=>g.list)),sourceIds=new Set(source.flatMap(g=>g.cells));
       const dest=groups.slice(d*n,(d+1)*n).filter((_,j)=>mask&(1<<j)),units=[...source.map(unit),...dest.map(unit)];
       const targets=candidates.filter(i=>(mask&(1<<keys[d](i)))&&!sourceIds.has(i));
       if(!targets.length)return null;
       return stepped('cross',targets,'Locked set · '+k+' units',[
         page(labels(source)+' require '+k+' cats, one in each group.',labels(source,true)+' ต้องมีแมวกลุ่มละหนึ่งตัว รวม '+k+' ตัว',cells,source.map(unit)),
         page('All candidates fit in exactly '+k+' destination groups: '+labels(dest)+'. These groups are fully reserved.','ตัวเลือกอยู่ในกลุ่มปลายทาง '+k+' กลุ่มพอดี ได้แก่ '+labels(dest,true)+' จึงถูกจองครบ',cells,units),
         page('Cross out '+coordinateList(targets)+': those reserved groups cannot hold another cat.','กากบาท '+coordinateList(targets)+' ได้ เพราะกลุ่มปลายทางรับแมวเพิ่มไม่ได้',cells,units,targets,true)
       ]);
     }
     for(let j=start;j<=gs.length-(k-chosen.length);j++){const next=mask|masks[j];if(pop(next)>k)continue;const h=combo([...chosen,j],j+1,next);if(h)return h}
     return null;
   }
   const h=combo([],0,0);if(h)return h;
 }

 // Enumerate compatible placements in 2–4 disjoint units. Only complete,
 // nonempty enumerations justify deductions. Bounded local capacity analysis.
 let tupleWork=0;const tupleBudget=18000;
 for(let k=2;k<=4;k++)for(const family of types){
   const gs=[...family].filter(g=>g.list.length>=2).sort((a,b)=>a.list.length-b.list.length).slice(0,9);
   function enumerateSets(chosen,start){
     if(tupleWork>=tupleBudget)return null;
     if(chosen.length<k){for(let j=start;j<=gs.length-(k-chosen.length);j++){const h=enumerateSets([...chosen,gs[j]],j+1);if(h)return h;if(tupleWork>=tupleBudget)break}return null}
     const tuples=[];let complete=true,visits=0;
     function walk(p){
       if(++tupleWork>tupleBudget||++visits>1800){complete=false;return}
       if(p.length===k){tuples.push(p);return}
       for(const i of chosen[p.length].list){if(p.every(j=>!peers[i].has(j)))walk([...p,i]);if(!complete)return}
     }
     walk([]);if(!complete||!tuples.length)return null;
     const source=uniq(chosen.flatMap(g=>g.list)),units=chosen.map(unit),support=new Set(tuples.flat());
     const forced=source.filter(i=>tuples.every(t=>t.includes(i))),unsupported=source.filter(i=>!support.has(i));
     const outside=candidates.filter(i=>!source.includes(i)&&tuples.every(t=>t.some(j=>peers[i].has(j))));
     const targets=forced.length?[forced[0]]:uniq([...unsupported,...outside]);if(!targets.length)return null;
     const kind=forced.length?'cat':'cross',title=k===2?'Compatible pair analysis':'Compatible group analysis';
     const tupleText=tuples.length<=6?tuples.map(t=>'('+t.map(at).join(' + ')+')').join(' · '):'';
     const pages=[
       page(labels(chosen)+' need '+k+' different cats. Reject every pair of positions that conflicts.',labels(chosen,true)+' ต้องมีแมว '+k+' ตัวที่แตกต่างกัน ตัดชุดที่มีคู่ตำแหน่งขัดกัน',source,units),
       page(tuples.length+' compatible '+(k===2?'pairs':'configurations')+' remain. '+(tupleText||'White frames show the supported candidates.'),'เหลือ '+tuples.length+' '+(k===2?'คู่':'ชุด')+' ที่อยู่ร่วมกันได้ '+(tupleText||'กรอบขาวแสดงตัวเลือกที่ยังอยู่ได้'),[...support],units)
     ];
     if(kind==='cat')pages.push(page(at(targets[0])+' occurs in every compatible configuration. Place a cat there.',at(targets[0])+' อยู่ในทุกชุดที่เป็นไปได้ จึงวางแมวได้',[...support],units,targets,true));
     else{
       if(unsupported.length)pages.push(page(coordinateList(unsupported)+' never occurs in any compatible configuration. Cross out these squares.',coordinateList(unsupported)+' ไม่อยู่ในชุดที่เป็นไปได้เลย จึงกากบาทได้',[...support],units,unsupported,true));
       if(outside.length)pages.push(page(coordinateList(outside)+' conflicts with at least one cat in every configuration. Cross out these squares.',coordinateList(outside)+' ขัดกับแมวอย่างน้อยหนึ่งตัวในทุกชุด จึงกากบาทได้',[...support],units,outside,true));
       if(unsupported.length&&outside.length)pages.push(page('Cross out all '+targets.length+' proved exclusions.','กากบาททั้ง '+targets.length+' ช่องที่พิสูจน์แล้วได้เลย',[...support],units,targets,true));
     }
     return stepped(kind,targets,title,pages);
   }
   const h=enumerateSets([],0);if(h)return h;
 }

 // Mixed exact-one cover: overlapping units may share the same cat.
 // Enumerate all local covers, with a strict cap and no deduction on truncation.
 let coverWork=0;
 const coverGroups=[...opts].sort((a,b)=>a.list.length-b.list.length).slice(0,14);
 for(let a=0;a<coverGroups.length;a++)for(let d=a+1;d<coverGroups.length;d++)for(let e=d+1;e<coverGroups.length;e++){
   if(coverWork>=12000)break;
   const gs=[coverGroups[a],coverGroups[d],coverGroups[e]],units=gs.map(unit);
   if(new Set(units.map(u=>Math.floor(u/n))).size<2||!gs.some((g,j)=>gs.some((h,k)=>j<k&&g.list.some(i=>h.list.includes(i)))))continue;
   const source=uniq(gs.flatMap(g=>g.list)),covers=[];let visits=0,complete=true;
   function walk(chosen){
     if(++visits>1200||++coverWork>12000){complete=false;return}
     const unfilled=gs.filter(g=>!chosen.some(i=>g.cells.includes(i)));
     if(!unfilled.length){covers.push(chosen);return}
     const lists=unfilled.map(g=>g.list.filter(i=>chosen.every(k=>!peers[i].has(k)))).sort((a,b)=>a.length-b.length);
     for(const i of lists[0]){walk([...chosen,i]);if(!complete)return}
   }
   walk([]);if(!complete||!covers.length)continue;
   const support=new Set(covers.flat()),forced=source.filter(i=>covers.every(c=>c.includes(i)));
   const targets=forced.length?[forced[0]]:candidates.filter(i=>source.includes(i)?!support.has(i):covers.every(c=>c.some(j=>peers[i].has(j))));
   if(!targets.length)continue;
   const kind=forced.length?'cat':'cross';
   return stepped(kind,targets,'Mixed-unit exact cover',[
     page(labels(gs)+' each need exactly one cat. A cat at an intersection can satisfy more than one group.','ใน'+labels(gs,true)+' ต้องมีแมวกลุ่มละหนึ่งตัว แมวที่จุดตัดนับให้ได้มากกว่าหนึ่งกลุ่ม',source,units),
     page(covers.length+' compatible local covers remain; white frames show the supported positions.','เหลือ '+covers.length+' ชุดที่ครอบคลุมทุกกลุ่มโดยไม่ขัดกัน กรอบขาวแสดงตำแหน่งที่ยังเป็นไปได้',[...support],units),
     page(kind==='cat'?at(targets[0])+' belongs to every cover. Place a cat.':'No cover allows '+coordinateList(targets)+'. Cross out these cells.',kind==='cat'?at(targets[0])+' อยู่ในทุกชุด จึงวางแมวได้':'ไม่มีชุดใดรองรับ '+coordinateList(targets)+' จึงกากบาทได้',[...support],units,targets,true)
   ]);
 }

 // Constrained strip matching: unlike pairwise support, all selected lines
 // must simultaneously use different opposite lines and regions.
 let stripWork=0;
 for(let len=5;len<=Math.min(7,n);len++)for(let axis=0;axis<2;axis++)for(let start=0;start+len<=n;start++){
   if(stripWork>=16000)break;
   const gs=groups.slice(axis*n+start,axis*n+start+len),lists=gs.map(g=>g.cells.filter(i=>known.has(i)||available.has(i)));
   if(lists.some(a=>!a.length)||lists.filter(a=>a.length>1).length<3)continue;
   const opposite=axis===0?col:row,support=new Set();let visits=0,complete=true,paths=0;
   function matchLine(k,usedLine,usedColor,prev,chosen){
     if(++visits>2500||++stripWork>16000){complete=false;return}
     if(k===len){paths++;for(const i of chosen)support.add(i);return}
     for(const i of lists[k]){
       const l=1<<opposite(i),c=1<<b[i];
       if((usedLine&l)||(usedColor&c)||(k&&peers[i].has(prev)))continue;
       matchLine(k+1,usedLine|l,usedColor|c,i,[...chosen,i]);if(!complete)return;
     }
   }
   matchLine(0,0,0,-1,[]);
   if(!complete||!paths)continue;
   const targets=lists.flat().filter(i=>available.has(i)&&!support.has(i));if(!targets.length)continue;
   const units=gs.map(unit);
   const extendedStrip=len===7&&lists.every(a=>a.length>=2)&&lists.reduce((sum,a)=>sum+a.length,0)>=30;
   return stepped('cross',targets,extendedStrip?'Extended strip matching':'Strip matching',[
     page(labels(gs)+' need one cat each. The cats must use different '+(axis===0?'columns':'rows')+' and regions, and consecutive cats cannot touch.','ใน'+labels(gs,true)+' ต้องมีแมวกลุ่มละหนึ่งตัว ใช้'+(axis===0?'คอลัมน์':'แถว')+'และพื้นที่สีไม่ซ้ำกัน แมวในแนวติดกันต้องไม่ชนกัน',lists.flat(),units),
     page(paths+' complete compatible paths remain. White frames show their supported positions.','เหลือ '+paths+' เส้นทางที่เข้ากันได้ครบทั้งแถบ กรอบขาวแสดงตำแหน่งที่ยังรองรับได้',[...support],units),
     page('No complete path contains '+coordinateList(targets)+'. Cross out these cells.','ไม่มีเส้นทางที่ถูกกติกาตลอดแถบซึ่งผ่าน '+coordinateList(targets)+' จึงกากบาทได้',[...support],units,targets,true)
   ]);
 }
 // Common consequence / forcing net: case split on every candidate of a unit.
 // Propagation is deterministic; contradictory branches are discarded.
 let netWork=0;
 for(const g of [...opts].filter(g=>g.list.length>=2&&g.list.length<=5).sort((a,b)=>a.list.length-b.list.length)){
   if(netWork+g.list.length>100)break;netWork+=g.list.length;
   const branches=g.list.map(i=>({i,p:propagate(new Set([...known,i]),excluded)})),good=branches.filter(x=>!x.p.bad);
   if(!good.length)continue;
   const forced=candidates.filter(i=>good.every(x=>x.p.y.has(i))),empty=candidates.filter(i=>good.every(x=>x.p.x.has(i)));
   const targets=forced.length?[forced[0]]:empty;if(!targets.length)continue;
   const kind=forced.length?'cat':'cross';
   const pages=[page(g.name+' needs one cat. Consider every possible position: '+coordinateList(g.list)+'.',unitTh(g)+' ต้องมีแมวหนึ่งตัว ลองทุกตำแหน่งที่เป็นไปได้: '+coordinateList(g.list),g.list,[unit(g)])];
   for(const {i,p} of branches){
     pages.push(page('Assume '+at(i)+' contains a cat.','สมมติว่า '+at(i)+' มีแมว',[i],[unit(g)]));
     for(const step of p.steps)pages.push(page(at(step.cell)+' is forced: only one candidate remains in '+groups[step.unit].name+'.',at(step.cell)+' ถูกบังคับ เพราะเหลือช่องเดียวใน'+unitTh(groups[step.unit]),[i,step.cell],[step.unit]));
     if(p.bad)pages.push(page(p.bad+' This branch is impossible.',(Number.isInteger(p.failedUnit)?unitTh(groups[p.failedUnit])+' ไม่เหลือช่องวางแมว':thaiHintBody(p.bad))+' สมมติฐานนี้ขัดแย้ง',p.conflictCells||[],Number.isInteger(p.failedUnit)?[p.failedUnit]:[]));
     else pages.push(page('This branch implies '+coordinateList(targets)+(kind==='cat'?' contains a cat.':' must be empty.'),'สมมติฐานนี้บังคับว่า '+coordinateList(targets)+(kind==='cat'?' ต้องมีแมว':' ต้องว่าง'),[i,...targets],[unit(g)]));
   }
   pages.push(page('Every non-contradictory branch implies the same result. '+(kind==='cat'?'Place a cat at ':'Cross out ')+coordinateList(targets)+'.','ทุกกรณีที่ยังไม่ขัดแย้งให้ผลตรงกัน '+(kind==='cat'?'วางแมวที่ ':'กากบาท ')+coordinateList(targets),g.list,[unit(g)],targets,true));
   const extended=good.length>=2&&(branches.reduce((sum,x)=>sum+x.p.steps.length,0)>=8||(branches.length>=3&&branches.reduce((sum,x)=>sum+x.p.steps.length,0)>=6));
   return stepped(kind,targets,extended?'Extended forcing net':'Common consequence',pages);
 }
 // Proof by contradiction with a readable chain of forced placements.
 function proof(i,assumeCat,p){return result(assumeCat?'cross':'cat',i,'Proof by contradiction','Assume '+at(i)+(assumeCat?' contains a cat.':' is empty.')+'\n'+[...p.trace,p.bad].join('\n')+'\nThis is impossible, so '+at(i)+(assumeCat?' must be empty.':' must contain a cat.')+note,[])}
 for(const i of candidates){let p=propagate(new Set([...known,i]),excluded);if(p.bad)return proof(i,true,p)}
 for(const i of candidates){let p=propagate(known,new Set([...excluded,i]));if(p.bad)return proof(i,false,p)}

 // Nested contradiction: an outer assumption and an exhaustive second split.
 let nestedWork=0;
 for(const i of candidates)for(const assumeCat of [true,false]){
   if(nestedWork>=160)break;
   const p=assumeCat?propagate(new Set([...known,i]),excluded):propagate(known,new Set([...excluded,i]));
   if(p.bad)continue;
   const remaining=groups.filter(g=>!g.cells.some(j=>p.y.has(j))).map(g=>({...g,list:g.cells.filter(j=>!p.x.has(j))})).filter(g=>g.list.length>=2&&g.list.length<=4).sort((a,b)=>a.list.length-b.list.length);
   if(!remaining.length)continue;
   const g=remaining[0];if(nestedWork+g.list.length>160)continue;
   nestedWork+=g.list.length;
   const branches=g.list.map(j=>({j,p:propagate(new Set([...p.y,j]),p.x)}));
   if(!branches.every(x=>x.p.bad))continue;
   const kind=assumeCat?'cross':'cat',units=[unit(g)];
   const pages=[page('Assume '+at(i)+(assumeCat?' contains a cat.':' is empty.'),'สมมติว่า '+at(i)+(assumeCat?' มีแมว':' ว่าง'),[i])];
   for(const st of p.steps)pages.push(page(at(st.cell)+' is forced in '+groups[st.unit].name+'.',at(st.cell)+' ถูกบังคับใน'+unitTh(groups[st.unit]),[st.cell],[st.unit]));
   pages.push(page('Now '+g.name+' must choose one of '+coordinateList(g.list)+'.','จากนั้น'+unitTh(g)+' ต้องเลือกหนึ่งช่องจาก '+coordinateList(g.list),g.list,units));
   for(const {j,p:q} of branches){
     pages.push(page('Try '+at(j)+'.','ทดลองวางแมวที่ '+at(j),[j],units));
     for(const st of q.steps)pages.push(page(at(st.cell)+' is forced in '+groups[st.unit].name+'.',at(st.cell)+' ถูกบังคับใน'+unitTh(groups[st.unit]),[st.cell],[st.unit]));
     pages.push(page(q.bad,Number.isInteger(q.failedUnit)?unitTh(groups[q.failedUnit])+' ไม่เหลือช่องวางแมว':thaiHintBody(q.bad),q.conflictCells||[],Number.isInteger(q.failedUnit)?[q.failedUnit]:[]));
   }
   pages.push(page('Every inner branch contradicts a rule. '+at(i)+(assumeCat?' must be empty.':' must contain a cat.'),'ทุกกรณีย่อยขัดกับกติกา '+at(i)+(assumeCat?' จึงต้องว่าง':' จึงต้องมีแมว'),g.list,units,[i],true));
   return stepped(kind,[i],'Nested contradiction',pages);
 }
 // A deeper search may prove impossibility but never gives an unexplained answer.
 nodes=0;
 for(const i of candidates){if(nodes>=limit)break;const before=nodes,v=search(new Set([...known,i]),excluded);if(v===-1)return result('cross',i,'Deeper contradiction','Try assuming '+at(i)+' contains a cat in Sandbox. A bounded logical search checked '+(nodes-before)+' branch'+(nodes-before===1?'':'es')+' under that assumption: every possible completion violates at least one rule. Therefore this square must be empty.'+note+'\nThis proof needs branching beyond a short forced-move chain. No stored answer was used.')}
 return noMove('Try a hypothesis','No short, verified deduction was found within the search limit. Try a candidate in Sandbox and look for a row, column, or color region with no remaining square. No answer was revealed.');
}

function techniqueStars(title){
 if(title==='Elimination · confirmed cat'||title==='Only possible square')return 1;
 if(title==='Locked candidates'||title==='Common-peer elimination')return 2;
 if(title==='Compatible pair analysis'||/^Locked set · [23] units$/.test(title))return 3;
 if(title==='Compatible group analysis'||title==='Mixed-unit exact cover'||title.startsWith('Locked set ·'))return 4;
 if(title==='Strip matching'||title==='Common consequence'||title==='Proof by contradiction')return 5;
 if(title==='Extended strip matching'||title==='Extended forcing net'||title==='Nested contradiction'||title==='Deeper contradiction')return 6;
 return 0;
}


self.onmessage=e=>{
 const {pool,existing,tier,seed,target,recentAnswers=[]}=e.data,rng=seededRandom(seed),seen=new Set(existing),p=pool.map(decodeBoard),recent=new Set(recentAnswers),used=new Set(p.map(solutionKey));
 if(!p.length){self.postMessage({error:'Empty seed pool.'});return}
 const rand=k=>Math.floor(rng()*k),pick=a=>a[rand(a.length)],goal=target||{n:7,d:tier||2,w:14};
 const distance=b=>2*Math.abs(b.d-goal.d)+.7*Math.abs(b.n-goal.n)+.15*Math.abs(Math.log((b.w||b.n)/(goal.w||goal.n)));
 let best=null,loss=Infinity,start=Date.now(),freshCount=0;
 const consider=b=>{
   if(!b||recent.has(solutionKey(b))||(!target&&tier&&b.d!==tier))return false;
   const fresh=!used.has(solutionKey(b));let z=distance(b)+(fresh?0:3.5);
   if(z<loss){best=b;loss=z}
   if(fresh)freshCount++;
   return fresh&&(!target||b.n===goal.n&&b.d===goal.d)
 };
 const accept=b=>{self.postMessage({board:encodeBoard(b),relaxed:!!target&&(b.n!==goal.n||b.d!==goal.d),freshAnswer:!used.has(solutionKey(b))})};
 for(let i=0;i<1400;i++){
   let elapsed=Date.now()-start;if(elapsed>12000)break;
   let n=goal.n;if(i%5===4)n=Math.max(5,Math.min(12,goal.n+(rng()<.5?-1:1)));
   let a=null,kind=i%5;
   if(goal.d<=2||kind===0){a=randomPuzzle(n,rng,goal.d>=2||rng()<.35)}
   else if(kind<=3){let q=p.filter(b=>b.n===n-1&&Math.abs(b.d-goal.d)<=2);if(!q.length)q=p.filter(b=>b.n<12&&Math.abs(b.d-goal.d)<=1);if(q.length)a=growPuzzle(pick(q),rng);else a=randomPuzzle(n,rng,true)}
   else {let q=p.filter(b=>b.n===n&&Math.abs(b.d-goal.d)<=1);if(!q.length)q=p.filter(b=>Math.abs(b.d-goal.d)<=1);if(q.length){const base=pick(q);if(rng()<.65){a=shrinkPuzzle(base,rng);if(a&&a.n<n)a=growPuzzle(a,rng)}else a=reseedPuzzle(base,rng)}}
   if(a&&!recent.has(solutionKey(a))&&!used.has(solutionKey(a))){let b=verifyCandidate(a,seen,logicHint,techniqueStars);if(consider(b)){accept(b);return}}
   // Bounded fallback: a never-before-seen board may reuse an older answer, never a recent answer.
   if(i%8===7&&elapsed>=2500){let q=p.filter(b=>!recent.has(solutionKey(b))&&b.n===n&&Math.abs(b.d-goal.d)<=1);if(!q.length)q=p.filter(b=>!recent.has(solutionKey(b))&&Math.abs(b.d-goal.d)<=1);if(q.length){let b=mutatePuzzle(pick(q),rng,seen,logicHint,techniqueStars);if(b&&Array.from({length:b.n},(_,k)=>regionConnected(b.n,b.b,k)).every(Boolean))consider(b)}}
   if(i%25===0)self.postMessage({attempt:i+1});
   if(best&&loss<.8&&freshCount&&elapsed>=3500)break;
 }
 if(best)accept(best);else self.postMessage({error:'No verified non-recent puzzle found within search budget.'})
};
