import {assessmentQuestions} from './assessment-bank.js';
// Frozen Phase 4 bank lets existing sessions finish without mixing assessment versions.
export const topics=[
 [
 ['共同接地','Arduino 正在供電。哪個接腳是電壓的共同參考點？','測試台已有 5V，還需要把藍色回流軌接到哪裡？','GND','D9','另一個 5V 孔','GND 提供共同的電位參考與電流回路。'],
 ['麵包板導通','a2 插了一條線。哪個孔與它在板內直接相通？','把接在 a2 的線移到哪裡可保持同一個接點？','e2','f2','a3','同列 a–e 相通，中間溝槽與前後列分隔了接點。'],
 ['電源軌','要把 5V 送到紅軌，應接到哪一組孔？','兩條供電軌已隔開。哪個接法能讓後續負載取得電位差？','5V 接 P，GND 接 N','5V 和 GND 都接 P','把 P 直接連到 N','供電與回流需分開。直接連通 5V 和 GND 會短路。']
 ],[
 ['LED 極性','一顆未剪腳的普通 LED，哪一腳通常是陽極？','燈板的 A 腳標記掉了。哪個特徵可先用來辨認陽極？','較長的腳','外殼平邊的腳','任一腳','常見 LED 長腳是陽極 A，平邊通常標示陰極 K。'],
 ['限制電流','地下圖書館的 LED 直接接電源，為什麼可能損壞？','有人用導線跨接電阻兩端。燈亮後，哪個風險會增加？','流經 LED 的電流過大','LED 會交換正負極','電阻會改變 LED 的顏色','沒有適當限流時，過大電流可能損壞 LED。'],
 ['串聯路徑','D9 驅動照明時，怎樣讓同一股電流流過電阻和 LED？','把電阻移到 LED 陰極與 GND 之間，什麼條件下仍可限流？','兩者在同一條串聯路徑','在電阻兩端再接一條線','電阻只接一腳','電阻可放在 LED 前或後，電流都必須流經它。']
 ],[
 ['被動壓電片','被動式蜂鳴器要怎樣才能持續發出指定音高？','壓電片接 5V 只響了一下。應提供什麼訊號？','週期性變化的訊號','固定 5V','只接 GND','被動式需要外部振盪訊號，主動式常內建振盪器。'],
 ['蜂鳴器接線','本關程式在 D6 播放 880 Hz。正端應接哪裡？','測得 D6 有方波，但蜂鳴器正端是固定電壓。應把正端改接哪裡？','D6','5V','GND','D6 提供週期訊號，固定電壓無法產生持續的指定音調。'],
 ['回流路徑','蜂鳴器正端已接 D6，負端應接到哪裡？','訊號線正常，但負端懸空。要補上哪個接點？','GND','D10','5V','負端要接回共同地，電流才能形成迴路。']
 ],[
 ['供電','HC-SR04 的 VCC 與 GND 各有什麼用途？','感測器收不到回波，應先確認哪一組供電接法？','VCC 接 5V，GND 接地','兩者都接 GND','VCC 接 Echo','VCC 與 GND 提供模組工作所需的電位差。'],
 ['觸發與回波','Arduino 從 D10 發出脈衝，應送往哪個接腳？','兩條訊號線交換了。怎樣讓程式觸發並讀回回波？','D10 接 Trig，D11 接 Echo','D10 接 Echo，D11 接 Trig','兩腳都接 D10','Trig 接收觸發，Echo 回報聲波往返時間。'],
 ['往返時間','為什麼距離等於聲速乘時間再除以二？','回波時間對應 40 cm 聲程。反射物為何在 20 cm？','聲波走了去程與回程','聲速減半','兩個接腳各量一半','Echo 的脈衝包含兩段路程，到物體的單程距離是一半。']
 ]
];
export function newLearning(mode,assigned=null){
 return {id:crypto.randomUUID(),assessmentVersion:5,mode,assigned,scope:assigned===null?[0,1,2,3]:[assigned],phase:'pre',answers:[],events:[],time:[0,0,0,0],cleared:[]};
}
export function questions(run,stage,room){
 if(run.assessmentVersion===5)return assessmentQuestions(run,stage,room);
 const scope=run.scope;
 const indices=stage==='check'?[[room,run.mode==='adventure'?2:1],[room,run.mode==='adventure'?1:0]]:scope.length===1?[0,1,2].map(i=>[scope[0],i]):[[0,1],[1,1],[1,0],[2,2],[3,2]];
 return indices.map(([r,i],j)=>{
  const [concept,pre,post,correct,...rest]=topics[r][i],options=[correct,rest[0],rest[1]],shift=(j+r+(stage==='post'?1:0))%3;
  return {room:r,concept,prompt:stage==='post'||stage==='check'&&run.mode==='adventure'?post:pre,correct,options:[...options.slice(shift),...options.slice(0,shift)],reason:rest[2]};
 });
}
const rate=(n,d)=>d?Math.round(100*n/d):null;
export const percent=n=>n===null?'未測量':n+'%';
export function summary(run){
 const scores={};
 for(const stage of ['pre','post','check']){
  const answered=run.answers.filter(a=>a.stage===stage&&(stage!=='check'||a.attempt===1));
  scores[stage]=rate(answered.filter(a=>a.ok).length,answered.length);
 }
 const quizRetries=run.answers.filter(a=>a.stage==='check'&&a.attempt>1).length;
 const conceptErrors=[];
 for(const answer of run.answers.filter(a=>!a.ok)){
  let entry=conceptErrors.find(e=>e.stage===answer.stage&&e.room===answer.room&&e.concept===answer.concept);
  if(!entry){entry={stage:answer.stage,room:answer.room,concept:answer.concept,count:0};conceptErrors.push(entry);}
  entry.count++;
 }
 const rooms=topics.map((_,i)=>{
  const events=run.events.filter(e=>e.room===i),tests=events.filter(e=>e.type==='test'),faults=tests.filter(e=>!e.ok),hints=events.filter(e=>e.type==='hint').length;
  const done=events.some(e=>e.type==='complete'),visited=events.some(e=>e.type==='bench');
  const diagnosis=events.filter(e=>e.type==='diagnose');
  const corrections=faults.flatMap(fault=>{const at=events.indexOf(fault),next=events.slice(at+1).find(e=>e.type==='test'&&e.ok);if(!next)return [];const hintsDuring=events.slice(at+1,events.indexOf(next)).some(e=>e.type==='hint');return [{reason:fault.message,before:fault.wires,after:next.wires,withoutHint:!hintsDuring}];});
  return {corrections,room:i,visited,done,first:tests[0]?.ok??null,accuracy:rate(tests.length-faults.length,tests.length),faults,hints,retries:Math.max(0,tests.length-1),seconds:run.time[i],read:events.some(e=>e.type==='book'),diagnosed:diagnosis.some(e=>e.ok),diagnosing:diagnosis.length>0,corrected:faults.length>0&&tests.at(-1)?.ok===true};
 });
 const played=rooms.filter(r=>r.visited),done=played.filter(r=>r.done),diagnosed=rooms.filter(r=>r.diagnosing);
 const first=rate(played.filter(r=>r.first).length,played.length),final=rate(done.length,played.length),diagnosis=rate(diagnosed.filter(r=>r.diagnosed&&r.done).length,diagnosed.length);
 const hints=rooms.reduce((n,r)=>n+r.hints,0),retries=rooms.reduce((n,r)=>n+r.retries,0);
 const achievements=[done.some(r=>r.first)&&'完美接線',done.some(r=>!r.hints)&&'獨立工程師',rooms.some(r=>(r.diagnosed&&r.done)||r.corrected)&&'故障偵探',scores.check>=80&&'理論專家',done.length===4&&'全能騎士'].filter(Boolean);
 const evidence=[scores.post>=80&&scores.check>=80,final===100&&first>=50,rooms.some(r=>(r.diagnosed&&r.done)||r.corrected),done.length>0&&!hints&&!retries].filter(Boolean).length;
 return {scores,rooms,first,final,diagnosis,hints,retries,quizRetries,conceptErrors,done:done.length,achievements,title:['電路新手','電路學徒','機械工程師','魔導大師'][Math.min(3,evidence)],gain:scores.post===null||scores.pre===null?null:scores.post-scores.pre};
}
