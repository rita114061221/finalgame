import {newLearning} from './learning.js';
import {quiz,dashboard} from './learning-ui.js';
import { levels } from './levels.js';
import { rooms } from './rooms.js';
import { AudioEngine } from './audio.js';
import { SceneController } from './scene.js';
import { workshop } from './workshop.js';
import { freshProgress, migrateProgress, doorUnlocked, repairRoom, enterExit } from './progress.js';
import { inventoryMarkup, chestState } from './inventory.js';
import { openChest } from './chest.js';
import { openNotebook } from './notebook.js';
import { setupAudioControls } from './audio-controls.js';

import {chapters,mark,objective,guideTarget,benchBlock,archiveBlock,apparatusOn,suppliesActive} from './campaign.js';
import {sceneEffects,questContent,journal,cinematic,diagnose} from './adventure-ui.js';

import {recoveryView,bindComparison,escapeFilm} from './recovery.js';
const app = document.querySelector('#app'), audio = new AudioEngine();
let game, scene, mode = 'title', review = null, transitionToken = 0;
const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
function toast(message) {
  const element = document.querySelector('#toast'); element.textContent = message; element.style.display = 'block';
  clearTimeout(toast.timeout); toast.timeout = setTimeout(() => { element.style.display = 'none'; }, 3500);
}
function save() { try { localStorage.setItem('arcane-knight-save', JSON.stringify(game)); } catch {} }
function load() { try { return migrateProgress(JSON.parse(localStorage.getItem('arcane-knight-save'))); } catch { return null; } }
function header() {
  document.querySelector('#mission').textContent = rooms[game.level].name;
  document.querySelector('#timer').textContent = `${clock(game.seconds)} · ${game.level + 1}/4`;
  const portrait = document.querySelector('#hero-portrait');
  portrait.style.backgroundPosition = `${game.completed.includes(game.level) ? 0 : game.seconds > 780 ? 100 : 66.666}% 0`;
}
setupAudioControls(audio);
if(new URLSearchParams(location.search).has('debug'))window.__arcaneAudio=audio;
audio.onCue=message=>{const caption=document.querySelector('.sound-caption');if(caption)caption.textContent=message;};
function notebook(chapter=review??game.level){
  scene?.clear();event('book');save();openNotebook({unlocked:game.notes,chapter,audio});
}
function tell(title,text,face=2){modal(title,text,face);}
function coreAction(){
  const i=game.level,ch=chapters[i],story=game.story;
  if(i===0&&game.completed.includes(i)&&!story.relay){
    story.relay=true;save();audio.effect('unlock');explore(true);
    return tell('繼電器已合上','藍色能源流過主管，升降閘的馬達醒了。控制台現在能讀出事故前最後一次操作。',0);
  }
  if(story.mode==='adventure'&&!story.diagnosed.includes(i)){
    if(!story.stations.includes(i)||!story.keepsakes.includes(i))return tell(ch.core,'先取巡檢工具，並檢查元件箱底的證物，才能辨認故障支路。');
    return diagnose(game,audio,save,text=>{explore();tell('診斷已記入巡檢表',text,0);},detail=>event('diagnose',detail));
  }
  tell(ch.core,apparatusOn(game,i)?'設備運轉穩定。'+objective(game,i):ch.arrival);
}
function refreshInventory(){
 const inventory=app.querySelector('.inventory-bar');if(!inventory)return;inventory.innerHTML=inventoryMarkup(game);
 inventory.querySelector('#inventory-notebook')?.addEventListener('click',()=>notebook());
 const box=app.querySelector('.object-box');if(box&&chestState(game,game.level).opened)box.src=`assets/interactions/room-${game.level}-box-open.png`;
}
document.querySelector('#closeDialog').onclick = () => document.querySelector('#dialog').close();
function modal(title, text, face = 2) {
  scene?.clear();
  document.querySelector('#dialogContent').innerHTML = `<div class="dialogue"><div class="portrait" style="background-position:${face * 100 / 3}% 0"></div><div><h2>${title}</h2><div class="speech-body">${text}</div></div></div>`;
  document.querySelector('#dialog').showModal();
}
function title() {
  transitionToken++; scene?.destroy(); mode = 'title';audio.setRoom(-1);audio.setFocus('title');
  app.innerHTML = `<section class="hero lost-hero"><div class="hero-content"><div class="eyebrow">CIRCUIT ESCAPE ROOM · THE UNSTABLE ARCANE CORE</div><h1>電路密室<br><span style="color:#d4a65a">失控的魔導核心</span></h1><p>你是地下實驗室的研究員。中央核心失控，四區進入安全封鎖。找回散落的手記，沿四條電路追查地下實驗室的最後一筆命令。</p><fieldset class="mode-select"><legend>選擇旅程</legend><label><input type="radio" name="route" value="classroom" checked><b>課堂模式</b><small>10–15 分鐘 · 探索與分級接線提示</small></label><label><input type="radio" name="route" value="adventure"><b>完整冒險</b><small>20–25 分鐘 · 箱底證物與故障量測</small></label></fieldset><label id="scope-label">課堂任務 <select id="scope"><option value="">四個控制區</option>${rooms.map(r=>'<option value="'+r.id+'">'+r.name+'</option>').join('')}</select></label> <button class="primary" id="start">開始冒險</button>${load() ? '<button id="continue">繼續上次旅程</button>' : ''}<p>WASD／方向鍵移動 · E 互動 · Shift 奔跑<br>觸控裝置：四方向控制盤，可同時按兩個方向斜移。</p></div></section>`;
  app.querySelectorAll('[name=route]').forEach(r=>r.onchange=()=>app.querySelector('#scope-label').hidden=r.value==='adventure');
  app.querySelector('#start').onclick=()=>{const route=app.querySelector('[name=route]:checked').value,value=app.querySelector('#scope').value;begin(route,route==='classroom'&&value!==''?Number(value):null);};
  app.querySelector('#continue')?.addEventListener('click',()=>{audio.start();game=load();review=null;resume();});
}
function begin(route,assigned){
 if(!game)game=load();if(game?.learning)archiveRun();
 audio.start();game=freshProgress(route);game.learning=newLearning(route,assigned);game.level=assigned??0;review=null;save();resume();
}
function archiveRun(){try{localStorage.setItem('arcane-report-'+game.learning.id,JSON.stringify(game.learning));}catch{}}
function event(type,detail={}){if(game?.learning&&review===null){game.learning.events.push({room:game.level,type,at:Date.now(),...detail});save();}}
function resume(){
 if(game.learning?.phase==='pre'){mode='quiz';quiz(app,game.learning,'pre',game.level,save,()=>{game.learning.phase='play';save();explore();modal('研究員手記','中央核心過載，四區封鎖。'+objective(game,game.level),3);});}
 else if(game.escaped)results();else explore();
}
function explore(animateUnlock = false) {
  scene?.destroy(); mode = 'explore'; header();audio.setRoom(game.level,apparatusOn(game,game.level));audio.setFocus('explore');
  const room = rooms[game.level], unlocked = doorUnlocked(game, game.level), exit = room.objects.find(object => object.id === 'exit');
  app.innerHTML = `<section style="--scene-mask:url('${room.background}')" class="exploration ${room.theme} ${unlocked ? 'restored' : ''} ${animateUnlock ? 'unlocking' : ''}" data-room="${game.level}" data-apparatus="${apparatusOn(game,game.level)}" data-supply="${suppliesActive(game,game.level)}" data-passage="${unlocked}">
    <div class="room-viewport" aria-label="${room.name}，可上下左右探索"><div class="room-world" style="--gate-x:${exit.x}px;--gate-y:${exit.y-98}px">
      <img class="room-base" src="${room.background}" alt="${room.name}的斜俯視地板與牆壁">
      ${sceneEffects(game)}<div class="door-portal ${unlocked ? 'open' : ''}" style="left:${exit.x}px;top:${exit.y-32}px"></div>
      ${room.objects.map(object => `<img class="room-object object-${object.id} ${object.id === 'exit' && unlocked ? 'unlocked' : ''}" src="${object.image}" alt="${object.label}" style="z-index:${object.depth}">
      <button class="room-hotspot ${game.story.mode==='classroom'&&guideTarget(game,room.id)===object.id?'guided-target':''}" data-object="${object.id}" style="left:${object.x}px;top:${object.y+15}px" aria-label="${object.label}">${object.id === 'exit' ? (unlocked ? '出口已開啟' : room.id===1?'舊書架':object.label+' · 封鎖') : object.id==='archive' && room.id===1 && !apparatusOn(game,1)?'未顯影石壁':object.label}</button>`).join('')}
      <div class="room-shading"></div><div class="knight-shadow"></div><canvas class="knight" width="96" height="140" aria-label="魔導機械騎士"></canvas>
    </div></div>
    <div class="room-caption"><span class="eyebrow">ROOM ${String(game.level+1).padStart(2,'0')}</span><span>${game.story.mode==='classroom'?objective(game,room.id):chapters[room.id].english}</span></div>
    <details class="quest-drawer"><summary>任務 ${unlocked ? '✓' : '◇'}</summary>${questContent(game)}</details>
    <div class="sound-caption">${apparatusOn(game,game.level)?'設備運轉穩定 · 故障已排除':['環境：機械震動與蒸氣','環境：遠風、水滴與電流','環境：齒輪與間歇警報（非 Buzzer 測試）','環境：古代機械與能源共鳴'][game.level]}</div>
    <div class="proximity" role="status"></div>
    <nav class="explore-controls" aria-label="探索操作"><div class="dpad" aria-label="四方向虛擬控制盤"><button data-move="w" aria-label="向上移動">▲</button><button data-move="a" aria-label="向左移動">◀</button><span></span><button data-move="d" aria-label="向右移動">▶</button><button data-move="s" aria-label="向下移動">▼</button></div><button data-interact class="primary">E 互動</button></nav>
    <footer class="inventory-bar" aria-label="工具袋"></footer>
  </section>`;
  scene = new SceneController({element:app,room,guide:game.story.mode==='classroom'?guideTarget(game,room.id):null,position:game.positions[game.level],audio,onInteract:interact,onPosition:position=>{game.positions[game.level]=position;}});
  refreshInventory();
  document.querySelector('#journal').onclick=()=>tell('沿途調查紀錄',journal(game));
  app.querySelector('#compare')?.addEventListener('click',()=>compareRoom(game.level));
  document.querySelector('#home').onclick = () => { save(); title(); };
  if (animateUnlock) { audio.effect(unlocked?'unlock':'pickup'); toast(objective(game,game.level)); }
}
function interact(id) {
  if (mode !== 'explore') return;
  const room = rooms[game.level];
  if (id === 'far') return toast('請先走近設備，再按 E 或互動按鈕。');
  const i=game.level,ch=chapters[i];
  if(id==='station'){
    const had=game.story.stations.includes(i);mark(game.story.stations,i);save();explore();
    return tell(had?ch.station:'取得 '+ch.tool,ch.stationText,2);
  }
  if(id==='archive'){
    const block=archiveBlock(game,i);if(block)return tell(ch.archive,block,2);
    const first=!game.story.records.includes(i);mark(game.story.records,i);save();explore(first);
    return tell(ch.discovery,ch.archiveText,3);
  }
  if (id === 'notes') {
    if(game.learning?.assessmentVersion===5 && !game.notes.includes(i) && !game.collected.includes(i))return toast('請先到收納箱取齊本房元件，再到這裡對照研究筆記。');
    if (!game.notes.includes(game.level)) game.notes.push(game.level);
    save();explore();notebook();return;
  }
  if (id === 'box') {
    scene.clear();openChest({game,room:game.level,audio,onSave:save,onChange:refreshInventory,onClose:()=>explore()});return;
  }
  if(id==='core')return coreAction();
  if (id === 'work') {
    const block=benchBlock(game,game.level);if(block)return toast(block);
    if(game.learning&&!game.learning.cleared.includes(i)){scene.destroy();mode='quiz';quiz(app,game.learning,'check',i,save,()=>{mark(game.learning.cleared,i);save();openWorkshop();},()=>notebook(i));return;}openWorkshop();return;
  }
  if (id === 'exit') {
    if (!doorUnlocked(game,game.level)) return modal('機械門尚未解鎖',objective(game,i),1);
    // SceneController checks physical proximity before this transition can be requested.
    mode = 'transition'; scene.destroy(); const token = ++transitionToken;
    app.querySelector('.exploration').classList.add('fade-out'); audio.setRoom(-1);audio.effect('unlock');
    setTimeout(() => {
      if (token !== transitionToken) return;
      enterExit(game); save();
      if (game.escaped) { audio.success(); results(); } else {
        explore();app.querySelector('.exploration').classList.add('fade-in');
        tell(rooms[game.level].name,game.story.mode==='classroom'?ch.transition:ch.transition+'<br><br>「'+chapters[game.level].arrival+'」',2);
      }
    },450);
  }
}
function openWorkshop() {
  scene?.destroy(); mode = 'work'; const level = review ?? game.level;audio.setRoom(level,doorUnlocked(game,level));audio.setFocus('work');
  event('bench');workshop(app,{level,state:review===null?game.states[level]:structuredClone(game.states[level]),audio,
    onChange:save,onNotebook:()=>notebook(level),adventure:game.story.mode==='adventure',
    onBack:()=>{save();review!==null?results():explore();},
    onHint:()=>{if(review===null){game.hints++;event('hint',{stage:Math.min(game.story.mode==='adventure'?2:3,game.states[level].hints)});save();}},
    onTest:result=>{if(review===null){event('test',{...result,wires:structuredClone(game.states[level].wires)});game.tests[level]++;if(game.tests[level]===1)game.first[level]=result.ok;if(!result.ok)game.errors.push({level,message:result.message});save();}},
    onComplete:()=>{
      if(review!==null){toast('複習成功！可返回成果頁。');return;}
      event('complete');repairRoom(game,level);save();explore(true);
    }
  });
}
function compareRoom(level){
  tell(rooms[level].name+' · 修復前後',recoveryView(level),0);
  bindComparison(document.querySelector('#dialogContent'));
}
function results() {
 if(game.learning){
  scene?.destroy();review=null;mode='result';const run=game.learning;audio.setFocus('result');audio.setRoom(-1);
  if(run.phase==='play'){run.phase='ending';save();}
  if(run.phase==='ending'){audio.setRoom(3,true);audio.setFocus('result');app.innerHTML='<section class="result"><div class="epilogue"></div><h2>'+ (run.assigned===null?'四道門外的晨光':'指定任務已完成')+'</h2><p>'+(run.assigned===null?'我曾研究如何用電子控制器驅動魔導設備。覆寫命令把四條支路合併，回授讓核心過載。逐區恢復供電、照明、警報及測距後，出口才得到安全放行訊號。':'你修復了'+rooms[game.level].name+'的控制電路。')+'</p><blockquote>真正的魔導核心，從來不是水晶，而是能夠理解並控制能源的人。</blockquote><p>科學不是魔法，理解原理才能真正掌握力量。</p><button id="post">進入後測</button></section>';if(run.assigned===null)escapeFilm(app.querySelector('.epilogue'));app.querySelector('#post').onclick=()=>{run.phase='post';save();results();};return;}
  if(run.phase==='post'){quiz(app,run,'post',game.level,save,()=>{run.phase='report';save();archiveRun();results();});return;}
  dashboard(app,game,{again:()=>begin(run.mode,run.assigned),home:title,review:i=>{review=i;openWorkshop();},compare:compareRoom});return;
 }
  scene?.destroy();mode='result';review=null;save();header();audio.setRoom(-1);audio.setFocus('result');
  document.querySelector('#mission').textContent='已逃離四間密室';
  const first=game.first.filter(Boolean).length;
  app.innerHTML=`<section class="result"><div class="eyebrow">ALL FOUR CHAMBERS RESTORED</div>${cinematic('epilogue')}<h1>四道門外的晨光</h1><p>${chapters[3].transition}</p><p>你找回 ${game.story.records.length} 份事故紀錄，使四套設備重新獨立控制。${game.story.mode==='adventure'?'已驗證 '+game.story.diagnosed.length+' 份故障診斷。':''}</p><div class="stats"><div class="stat"><b>${clock(game.seconds)}</b>總遊玩時間</div><div class="stat"><b>${game.completed.length}/4</b>房間修復進度</div><div class="stat"><b>${Math.round(first/4*100)}%</b>首次測試正確率</div><div class="stat"><b>${game.errors.length} / ${game.hints}</b>錯誤測試 / 提示次數</div></div><p>首次正確率＝首次測試即成功的關卡數 ÷ 4。此為遊戲紀錄，不代表正式學習後測成績。</p>${levels.map((level,i)=>`<article class="review"><h2>${rooms[i].name}</h2><p>${level.notes}</p><div class="solution">${level.solution.map(wire=>wire.join(' → ')).join('\n')}</div><p>${game.errors.filter(error=>error.level===i).map(error=>error.message).join('<br>')||'本關未記錄錯誤測試。'}</p><button data-review="${i}">複習本關接線</button> <button data-compare="${i}">比較修復前後</button></article>`).join('')}<button id="again" class="primary">重新冒險</button> <button id="title">返回標題</button></section>`;
  escapeFilm(app.querySelector('.epilogue'));
  app.querySelectorAll('[data-compare]').forEach(button=>button.onclick=()=>compareRoom(Number(button.dataset.compare)));
  app.querySelectorAll('[data-review]').forEach(button=>{button.onclick=()=>{review=+button.dataset.review;openWorkshop();};});
  app.querySelector('#again').onclick=()=>{game=freshProgress(game.story.mode);save();explore();};
  app.querySelector('#title').onclick=title;
}
setInterval(()=>{if(game&&review===null&&['explore','work'].includes(mode)&&!document.hidden){if(document.querySelector('.audio-settings[open]'))return;game.seconds++;if(game.learning)game.learning.time[game.level]++;header();if(game.seconds%10===0)save();}},1000);
window.addEventListener('pagehide',()=>{if(game)save();});
title();
