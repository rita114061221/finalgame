import {questions,summary,percent} from './learning.js';
import {chapters} from './campaign.js';
import {characterSheet} from './scene.js';
import {componentImage} from './inventory.js';

const component=(id,label)=>'<span class="quiz-component"><img src="'+componentImage(id)+'" alt=""><span>'+label+'</span></span>';
function circuitRow(label,parts){
 return '<div class="quiz-circuit"><strong>'+label+'</strong><div class="quiz-path">'+parts.join('<span aria-hidden="true">→</span>')+'</div></div>';
}
function questionGraphic(kind){
 const led=component('led','LED A → K'),resistor=component('resistor','330Ω'),power='<span>5V</span>',ground='<span>GND</span>';
 switch(kind){
  case 'holes':{
   const candidates=['e2','f2','a3','P1'];
   const hole=pin=>candidates.includes(pin)?'<button type="button" data-hole="'+pin+'" aria-label="選擇孔位 '+pin+'">'+pin+'</button>':'<span class="'+(pin==='a2'?'fixed-pin':'')+'">'+pin+'</span>';
   const row=n=>'<div class="pin-row">'+[...'abcdef'].map(letter=>hole(letter+n)).join('')+'</div>';
   return '<figure class="quiz-board"><figcaption>第一條線已插入 a2。點選第二條線的接點，或選下方的接線方式。</figcaption><div class="pin-rail">'+hole('P1')+'　正電源軌</div>'+row(2)+row(3)+'</figure>';
  }
  case 'power':return circuitRow('目前接線',[component('uno','UNO 5V'),'<span>正電源軌 P</span>'])+'<p class="diagram-caption">GND 尚未接線，負電源軌 N 尚未供後續負載使用。</p>';
  case 'reverse-led':return circuitRow('目前接線',['<span>D9 HIGH</span>',resistor,component('led','LED K → A'),ground]);
  case 'bypass':return circuitRow('目前接線',['<span>D9 HIGH</span>','<span class="bypassed"><span class="bridge">多餘導線</span>'+resistor+'</span>',led,ground]);
  case 'series':return circuitRow('電路 A',[power,resistor,led,ground])+circuitRow('電路 B',[power,led,resistor,ground]);
  case 'buzzer':return circuitRow('目前接線',['<span>D6 訊號</span>',component('buzzer','＋ Buzzer −'),'<span class="open-contact">懸空</span>']);
  case 'sonar':return '<figure class="quiz-figure">'+component('sonar','HC-SR04')+'<figcaption>目前接線　D10 → Echo　／　D11 → Trig</figcaption></figure>';
  default:return '';
 }
}

export function quiz(host,run,stage,room,save,done,onNotebook){
 const list=questions(run,stage,room),checkpoint=stage==='check';
 function render(){
  const solved=run.answers.filter(a=>a.stage===stage&&(!checkpoint||a.room===room)&&(!checkpoint||(a.ok&&a.acknowledged!==false)));
  const index=solved.length;
  if(index>=list.length){done();return;}
  const q=list[index],start=performance.now();
  host.innerHTML='<section class="assessment panel" data-stage="'+stage+'"><small>'+({pre:'前測',post:'後測',check:'關卡小測驗'})[stage]+'　'+(index+1)+' / '+list.length+'</small><h2>'+q.prompt+'</h2>'+(checkpoint?questionGraphic(q.graphic):'')+'<div class="choices"></div><p role="status"></p>'+(checkpoint&&onNotebook?'<button id="quiz-notebook">研究筆記</button>':'')+'</section>';
  host.querySelector('#quiz-notebook')?.addEventListener('click',onNotebook);
  const choices=host.querySelector('.choices'),options=checkpoint?q.options:[...q.options,'我不知道'];
  const attempts=()=>run.answers.filter(a=>a.stage===stage&&a.room===q.room&&(q.id?a.id===q.id:a.concept===q.concept));
  function explain(record){
   for(const button of host.querySelectorAll('.choices button,[data-hole]'))button.disabled=true;
   const feedback=host.querySelector('[role=status]');
   feedback.textContent=(record.ok?'答對了。':'再想一想。')+q.reason;
   const next=document.createElement('button');next.className='primary';next.textContent=record.ok?'繼續':'重新作答';
   next.onclick=()=>{record.acknowledged=true;save();render();};
   feedback.append(document.createElement('br'),next);
  }
  options.forEach((answer,index)=>{
   const button=document.createElement('button');button.textContent=answer;button.setAttribute('aria-label',answer);choices.append(button);
   if(q.graphic==='holes'){
    const pins=['a2 · e2','a2 · f2','a2 · a3','a2 · P1'][index];
    const marker=document.createElement('span');marker.className='quiz-holes';marker.textContent='● '+pins+' ●';marker.setAttribute('aria-hidden','true');button.prepend(marker);
    host.querySelector('[data-hole="'+pins.split(' · ')[1]+'"]').onclick=()=>button.click();
   }
   button.onclick=()=>{
    if(button.disabled)return;
    const record={...q,stage,answer,ok:answer===q.correct,attempt:attempts().length+1,ms:Math.round(performance.now()-start),at:Date.now()};
    if(checkpoint)record.acknowledged=false;
    run.answers.push(record);save();
    if(checkpoint)explain(record);else render();
   };
  });
  const latest=attempts().at(-1);
  if(checkpoint && latest?.acknowledged===false)explain(latest);
 }
 render();
}
export function dashboard(host,game,{again,home,review,compare}){
 const run=game.learning,data=summary(run),fmt=percent;
 const rows=data.rooms.map(r=>'<tr><th>'+chapters[r.room].name+'</th><td>'+(r.done?'已修復':r.visited?'已操作':'未測量')+'</td><td>'+fmt(r.accuracy)+'</td><td>'+(r.visited?r.faults.length:'—')+'</td><td>'+(r.visited?r.hints:'—')+'</td><td>'+(r.seconds?Math.round(r.seconds)+' 秒':'—')+'</td></tr>').join('');
 const advice=[...new Set([...run.answers.filter(a=>!a.ok).map(a=>'「'+a.concept+'」曾答錯。'+a.reason),...data.rooms.flatMap(r=>r.faults.map(e=>chapters[r.room].name+'曾出現「'+e.message+'」；可複習本章接線圖。'))])];
 const stageNames={pre:'前測',check:'關卡小測驗',post:'後測'};
 const answerReview=['pre','check','post'].map(stage=>'<h3>'+stageNames[stage]+'</h3><ol>'+run.answers.filter(a=>a.stage===stage).map(a=>'<li>'+a.prompt+'<br>作答：'+a.answer+'　正解：'+a.correct+'<br>'+a.reason+'</li>').join('')+'</ol>').join('');
 const mistakes=data.conceptErrors.map(e=>'<li>'+stageNames[e.stage]+' · '+e.concept+'　'+e.count+' 次</li>').join('');
 const stats=[['前測',fmt(data.scores.pre)],['後測',fmt(data.scores.post)],['分數變化',data.gain===null?'未測量':(data.gain>=0?'+':'')+data.gain+' 分'],['小測首次正確率',fmt(data.scores.check)],['小測重試',data.scores.check===null?'未測量':data.quizRetries+' 次'],['首次接線',fmt(data.first)],['最終接線',fmt(data.final)],['故障診斷',fmt(data.diagnosis)],['提示',data.hints+' 次'],['操作時間',Math.round(run.time.reduce((a,b)=>a+b,0))+' 秒'],['完成任務',data.done+' / '+run.scope.length]];
 host.innerHTML='<section class="result learning-report"><div class="report-heading"><canvas width="180" height="230" aria-label="魔導機械騎士"></canvas><div><small>個人學習紀錄 · '+(run.mode==='adventure'?'完整冒險':'課堂模式')+'</small><h1>'+data.title+'</h1><p>'+run.scope.map(i=>chapters[i].name).join(' · ')+'</p></div></div><div class="stats">'+stats.map(([k,v])=>'<div class="stat"><b>'+v+'</b>'+k+'</div>').join('')+'</div><h2>四項能力觀察</h2><p>知識理解　前測 '+fmt(data.scores.pre)+' → 後測 '+fmt(data.scores.post)+'，關卡小測首次答對 '+fmt(data.scores.check)+'</p><p>實際操作　首次接線 '+fmt(data.first)+'，最終修復 '+fmt(data.final)+'</p><p>問題解決　診斷成功 '+fmt(data.diagnosis)+'，曾修正接線的房間 '+data.rooms.filter(r=>r.corrected).length+' 間</p><p>學習自主性　提示 '+data.hints+' 次，重新提交 '+data.retries+' 次，查閱手冊 '+run.events.filter(e=>e.type==="book").length+' 次</p><h2>闖關紀錄</h2><div class="report-table"><table><tr><th>房間</th><th>進度</th><th>提交正確率</th><th>錯誤</th><th>提示</th><th>時間</th></tr>'+rows+'</table></div><h2>取得成就</h2><p>'+ (data.achievements.join('　·　')||'本次尚未取得成就')+'</p><h2>下次練習</h2><ul>'+ (advice.length?advice.map(s=>'<li>'+s+'</li>').join(''):'<li>本次紀錄沒有特定錯誤，可以嘗試用麵包板的等效接點完成同一條路徑。</li>')+'</ul><details><summary>查看答案、解析與完整學習報告</summary>'+(mistakes?'<h3>各知識點錯誤紀錄</h3><ul>'+mistakes+'</ul>':'')+'<p>百分比僅描述此次遊戲表現。紀錄編號 '+run.id+'</p>'+answerReview+run.events.filter(e=>e.type==="test").map(e=>'<p>'+chapters[e.room].name+' · '+e.message+'<br>'+e.wires.map(w=>w.join(' ↔ ')).join('、')+'</p>').join('')+'</details>'+(review?run.scope:[]).map(i=>'<button data-review="'+i+'">複習 '+chapters[i].name+'</button> <button data-compare="'+i+'">修復對照</button>').join(' ')+'<p><button id="download">下載個人 JSON 紀錄</button> <button id="again">重新挑戰</button> <button id="title">返回主選單</button></p></section>';
 const canvas=host.querySelector('canvas');characterSheet().then(sheet=>{if(sheet)canvas.getContext('2d').drawImage(sheet,392,360,155,200,0,0,178,230);});
 host.querySelector('#again').onclick=again;host.querySelector('#title').onclick=home;
 host.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>review(+b.dataset.review));
 host.querySelectorAll('[data-compare]').forEach(b=>b.onclick=()=>compare(+b.dataset.compare));
 host.querySelector('#download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:'失控的魔導核心',...run,summary:data},null,2)],{type:'application/json'}));a.download='電路學習紀錄-'+run.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
}
