import {questions,summary,percent} from './learning.js';
import {chapters} from './campaign.js';
import {characterSheet} from './scene.js';

export function quiz(host,run,stage,room,save,done){
 const list=questions(run,stage,room);
 function render(){
  const solved=run.answers.filter(a=>a.stage===stage&&(stage!=='check'||a.room===room)&&(stage!=='check'||a.ok));
  const index=solved.length;
  if(index>=list.length){done();return;}
  const q=list[index],start=performance.now();
  host.innerHTML='<section class="assessment panel"><small>'+({pre:'出發前 · 前測',post:'任務後 · 後測',check:'維修前 · 概念檢查'})[stage]+'　'+(index+1)+' / '+list.length+'</small><h2>'+q.prompt+'</h2><div class="choices"></div><p role="status"></p></section>';
  const choices=host.querySelector('.choices');
  for(const answer of q.options){
   const button=document.createElement('button');button.textContent=answer;choices.append(button);
   button.onclick=()=>{
    const ok=answer===q.correct,attempt=1+run.answers.filter(a=>a.stage===stage&&a.room===q.room&&a.concept===q.concept).length;
    run.answers.push({...q,stage,answer,ok,attempt,ms:Math.round(performance.now()-start),at:Date.now()});save();
    for(const b of choices.children)b.disabled=true;
    const feedback=host.querySelector('[role=status]');feedback.textContent=stage==='check'?(ok?'答對了。':'再想一想。')+q.reason:'答案已記錄。';
    const next=document.createElement('button');next.className='primary';next.textContent=stage==='check'&&!ok?'重新作答':'繼續';next.onclick=render;feedback.append(document.createElement('br'),next);
   };
  }
 }
 render();
}
export function dashboard(host,game,{again,home,review,compare}){
 const run=game.learning,data=summary(run),fmt=percent;
 const rows=data.rooms.map(r=>'<tr><th>'+chapters[r.room].name+'</th><td>'+(r.done?'已修復':r.visited?'已操作':'未測量')+'</td><td>'+fmt(r.accuracy)+'</td><td>'+(r.visited?r.faults.length:'—')+'</td><td>'+(r.visited?r.hints:'—')+'</td><td>'+(r.seconds?Math.round(r.seconds)+' 秒':'—')+'</td></tr>').join('');
 const advice=[...new Set([...run.answers.filter(a=>!a.ok).map(a=>'「'+a.concept+'」曾答錯。'+a.reason),...data.rooms.flatMap(r=>r.faults.map(e=>chapters[r.room].name+'曾出現「'+e.message+'」；可複習本章接線圖。'))])];
 const stats=[['前測',fmt(data.scores.pre)],['後測',fmt(data.scores.post)],['分數變化',data.gain===null?'未測量':(data.gain>=0?'+':'')+data.gain+' 分'],['首次接線',fmt(data.first)],['最終接線',fmt(data.final)],['故障診斷',fmt(data.diagnosis)],['提示',data.hints+' 次'],['操作時間',Math.round(run.time.reduce((a,b)=>a+b,0))+' 秒'],['完成任務',data.done+' / '+run.scope.length]];
 host.innerHTML='<section class="result learning-report"><div class="report-heading"><canvas width="180" height="230" aria-label="魔導機械騎士"></canvas><div><small>個人學習紀錄 · '+(run.mode==='adventure'?'完整冒險':'課堂模式')+'</small><h1>'+data.title+'</h1><p>'+run.scope.map(i=>chapters[i].name).join(' · ')+'</p></div></div><div class="stats">'+stats.map(([k,v])=>'<div class="stat"><b>'+v+'</b>'+k+'</div>').join('')+'</div><h2>四項能力觀察</h2><p>知識理解　前測 '+fmt(data.scores.pre)+' → 後測 '+fmt(data.scores.post)+'，維修小測首次答對 '+fmt(data.scores.check)+'</p><p>實際操作　首次接線 '+fmt(data.first)+'，最終修復 '+fmt(data.final)+'</p><p>問題解決　診斷成功 '+fmt(data.diagnosis)+'，曾修正接線的房間 '+data.rooms.filter(r=>r.corrected).length+' 間</p><p>學習自主性　提示 '+data.hints+' 次，重新提交 '+data.retries+' 次，查閱手冊 '+run.events.filter(e=>e.type==="book").length+' 次</p><h2>闖關紀錄</h2><div class="report-table"><table><tr><th>房間</th><th>進度</th><th>提交正確率</th><th>錯誤</th><th>提示</th><th>時間</th></tr>'+rows+'</table></div><h2>取得成就</h2><p>'+ (data.achievements.join('　·　')||'本次尚未取得成就')+'</p><h2>下次練習</h2><ul>'+ (advice.length?advice.map(s=>'<li>'+s+'</li>').join(''):'<li>本次紀錄沒有特定錯誤，可以嘗試用麵包板的等效接點完成同一條路徑。</li>')+'</ul><details><summary>查看完整學習報告</summary><p>百分比僅描述此次遊戲表現。紀錄編號 '+run.id+'</p><ol>'+run.answers.map(a=>'<li>'+a.prompt+'<br>作答：'+a.answer+'　正解：'+a.correct+'　用時 '+Math.round(a.ms/1000)+' 秒</li>').join('')+'</ol>'+run.events.filter(e=>e.type==="test").map(e=>'<p>'+chapters[e.room].name+' · '+e.message+'<br>'+e.wires.map(w=>w.join(' ↔ ')).join('、')+'</p>').join('')+'</details>'+(review?run.scope:[]).map(i=>'<button data-review="'+i+'">複習 '+chapters[i].name+'</button> <button data-compare="'+i+'">修復對照</button>').join(' ')+'<p><button id="download">下載個人 JSON 紀錄</button> <button id="again">重新挑戰</button> <button id="title">返回主選單</button></p></section>';
 const canvas=host.querySelector('canvas');characterSheet().then(sheet=>{if(sheet)canvas.getContext('2d').drawImage(sheet,392,360,155,200,0,0,178,230);});
 host.querySelector('#again').onclick=again;host.querySelector('#title').onclick=home;
 host.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>review(+b.dataset.review));
 host.querySelectorAll('[data-compare]').forEach(b=>b.onclick=()=>compare(+b.dataset.compare));
 host.querySelector('#download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:'失控的魔導核心',...run,summary:data},null,2)],{type:'application/json'}));a.download='電路學習紀錄-'+run.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
}
