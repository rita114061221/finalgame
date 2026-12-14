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
function notebook(chapter=review??game.level){scene?.clear();save();openNotebook({unlocked:game.notes,chapter,audio});}
function refreshInventory(){
 const inventory=app.querySelector('.inventory-bar');if(!inventory)return;inventory.innerHTML=inventoryMarkup(game);
 inventory.querySelector('#inventory-notebook')?.addEventListener('click',()=>notebook());
 const box=app.querySelector('.object-box');if(box&&chestState(game,game.level).opened)box.src=`assets/interactions/room-${game.level}-box-open.png`;
}
document.querySelector('#closeDialog').onclick = () => document.querySelector('#dialog').close();
function modal(title, text, face = 2) {
  scene?.clear();
  document.querySelector('#dialogContent').innerHTML = `<div class="dialogue"><div class="portrait" style="background-position:${face * 100 / 3}% 0"></div><div><h2>${title}</h2><p>${text}</p></div></div>`;
  document.querySelector('#dialog').showModal();
}
function title() {
  transitionToken++; scene?.destroy(); mode = 'title';audio.setRoom(-1);audio.setFocus('title');
  app.innerHTML = `<section class="hero"><div class="hero-content"><div class="eyebrow">FOUR CHAMBERS · ONE WAY OUT</div><h1>電路密室<br><span style="color:#d4a65a">魔導機械騎士</span></h1><p>穿越四座古代密室，搜尋失落的研究筆記。連接每一道電流，讓封鎖的機械門再次開啟。</p><div class="chips"><span>自由探索 × 電路修復</span><span>四個獨立密室</span><span>10–15 分鐘</span></div><button class="primary" id="start">開始冒險</button>${load() ? '<button id="continue">繼續上次旅程</button>' : ''}<p>WASD／方向鍵移動 · E 互動 · Shift 奔跑<br>觸控裝置：四方向控制盤，可同時按兩個方向斜移。</p></div></section>`;
  document.querySelector('#start').onclick = () => { audio.start(); game = freshProgress(); review = null; save(); explore(); modal('能源中斷！','四間密室依序封鎖。先閱讀研究筆記、找到元件箱，再到維修桌修復電路。修好後，請親自走到機械門離開。',3); };
  document.querySelector('#continue')?.addEventListener('click', () => { audio.start(); game = load(); review = null; game.escaped ? results() : explore(); });
}
function explore(animateUnlock = false) {
  scene?.destroy(); mode = 'explore'; header();audio.setRoom(game.level,doorUnlocked(game,game.level));audio.setFocus('explore');
  const room = rooms[game.level], unlocked = doorUnlocked(game, game.level), exit = room.objects.find(object => object.id === 'exit');
  app.innerHTML = `<section class="exploration ${room.theme} ${unlocked ? 'restored' : ''} ${animateUnlock ? 'unlocking' : ''}" data-room="${game.level}">
    <div class="room-viewport" aria-label="${room.name}，可上下左右探索"><div class="room-world">
      <img class="room-base" src="${room.background}" alt="${room.name}的斜俯視地板與牆壁">
      <div class="door-portal ${unlocked ? 'open' : ''}" style="left:${exit.x}px;top:${exit.y-32}px"></div>
      ${room.objects.map(object => `<img class="room-object object-${object.id} ${object.id === 'exit' && unlocked ? 'unlocked' : ''}" src="${object.id === 'exit' && unlocked ? object.image.replace('.png','-open.png') : object.image}" alt="${object.label}" style="z-index:${object.depth}">
      <button class="room-hotspot" data-object="${object.id}" style="left:${object.x}px;top:${object.y+15}px" aria-label="${object.label}">${object.id === 'exit' ? (unlocked ? '出口已開啟' : '機械門 · 封鎖') : object.label}</button>`).join('')}
      <div class="knight-shadow"></div><canvas class="knight" width="96" height="140" aria-label="魔導機械騎士"></canvas>
    </div></div>
    <div class="room-caption"><span class="eyebrow">ROOM ${String(game.level+1).padStart(2,'0')}</span><span>${room.description}</span></div>
    <details class="quest-drawer"><summary>任務 ${unlocked ? '✓' : '◇'}</summary><h3>${room.name}</h3><p>${levels[game.level].goal}</p><ul><li>${game.notes.includes(game.level) ? '✓' : '○'} 閱讀研究筆記</li><li>${game.collected.includes(game.level) ? '✓' : '○'} 蒐集電子元件</li><li>${unlocked ? '✓' : '○'} 修復電路並測試</li><li>前往機械門離開</li></ul><button id="home">儲存並返回標題</button></details>
    <div class="sound-caption">${unlocked?'設備運轉穩定 · 故障已排除':['環境：機械震動與蒸氣','環境：遠風、水滴與電流','環境：齒輪與間歇警報（非 Buzzer 測試）','環境：古代機械與能源共鳴'][game.level]}</div>
    <div class="proximity" role="status"></div>
    <nav class="explore-controls" aria-label="探索操作"><div class="dpad" aria-label="四方向虛擬控制盤"><button data-move="w" aria-label="向上移動">▲</button><button data-move="a" aria-label="向左移動">◀</button><span></span><button data-move="d" aria-label="向右移動">▶</button><button data-move="s" aria-label="向下移動">▼</button></div><button data-interact class="primary">E 互動</button></nav>
    <footer class="inventory-bar"><strong>工具袋</strong><span>${game.collected.map(index => rooms[index].supplies).join(' · ') || '尚未取得元件，探索房間尋找收納箱'}</span><small>房間 ${game.level+1}/4 · 已修復 ${game.completed.length}/4</small></footer>
  </section>`;
  scene = new SceneController({element:app,room,position:game.positions[game.level],audio,onInteract:interact,onPosition:position=>{game.positions[game.level]=position;}});
  refreshInventory();
  document.querySelector('#home').onclick = () => { save(); title(); };
  if (animateUnlock) { audio.effect('unlock'); toast('機關已解鎖！請走到機械門，按 E 或互動按鈕離開。'); }
}
function interact(id) {
  if (mode !== 'explore') return;
  const room = rooms[game.level];
  if (id === 'far') return toast('請先走近設備，再按 E 或互動按鈕。');
  if (id === 'notes') {
    if (!game.notes.includes(game.level)) game.notes.push(game.level);
    save();refreshInventory();notebook();return;
  }
  if (id === 'box') {
    scene.clear();openChest({game,room:game.level,audio,onSave:save,onChange:refreshInventory,onClose:()=>explore()});return;
  }
  if (id === 'core') return modal(room.objects.find(object=>object.id==='core').label,doorUnlocked(game,game.level) ? '設備已恢復運作，機械門已解鎖。請走到出口離開。' : levels[game.level].goal);
  if (id === 'work') {
    if (!game.collected.includes(game.level)) return toast('先探索元件收納箱，取得本房間的電子元件。');
    if (!game.notes.includes(game.level)) return toast('先讀取研究筆記，確認接腳與電路規則。');
    save(); openWorkshop(); return;
  }
  if (id === 'exit') {
    if (!doorUnlocked(game,game.level)) return modal('機械門尚未解鎖','本房間電路尚未完成修復與測試。檢查筆記、元件箱與工作桌。',1);
    // SceneController checks physical proximity before this transition can be requested.
    mode = 'transition'; scene.destroy(); const token = ++transitionToken;
    app.querySelector('.exploration').classList.add('fade-out'); audio.setRoom(-1);audio.effect('unlock');
    setTimeout(() => {
      if (token !== transitionToken) return;
      enterExit(game); save();
      if (game.escaped) { audio.success(); results(); } else { explore(); app.querySelector('.exploration').classList.add('fade-in'); }
    },450);
  }
}
function openWorkshop() {
  scene?.destroy(); mode = 'work'; const level = review ?? game.level;audio.setRoom(level,doorUnlocked(game,level));audio.setFocus('work');
  workshop(app,{level,state:game.states[level],audio,
    onNotebook:()=>notebook(level),
    onBack:()=>{save();review!==null?results():explore();},
    onHint:()=>{if(review===null){game.hints++;save();}},
    onTest:result=>{if(review===null){game.tests[level]++;if(game.tests[level]===1)game.first[level]=result.ok;if(!result.ok)game.errors.push({level,message:result.message});save();}},
    onComplete:()=>{
      if(review!==null){toast('複習成功！可返回成果頁。');return;}
      repairRoom(game,level);save();explore(true);
    }
  });
}
function results() {
  scene?.destroy();mode='result';review=null;save();header();audio.setRoom(-1);audio.setFocus('result');
  document.querySelector('#mission').textContent='已逃離四間密室';
  const first=game.first.filter(Boolean).length;
  app.innerHTML=`<section class="result"><div class="eyebrow">ALL FOUR CHAMBERS RESTORED</div><h1>光芒，重新流動。</h1><p>你修復了四個獨立密室，親自走過最後一道感應之門。</p><div class="stats"><div class="stat"><b>${clock(game.seconds)}</b>總遊玩時間</div><div class="stat"><b>${game.completed.length}/4</b>房間修復進度</div><div class="stat"><b>${Math.round(first/4*100)}%</b>首次測試正確率</div><div class="stat"><b>${game.errors.length} / ${game.hints}</b>錯誤測試 / 提示次數</div></div><p>首次正確率＝首次測試即成功的關卡數 ÷ 4。此為遊戲紀錄，不代表正式學習後測成績。</p>${levels.map((level,i)=>`<article class="review"><h2>${rooms[i].name}</h2><p>${level.notes}</p><div class="solution">${level.solution.map(wire=>wire.join(' → ')).join('\n')}</div><p>${game.errors.filter(error=>error.level===i).map(error=>error.message).join('<br>')||'本關未記錄錯誤測試。'}</p><button data-review="${i}">複習本關接線</button></article>`).join('')}<button id="again" class="primary">重新冒險</button> <button id="title">返回標題</button></section>`;
  app.querySelectorAll('[data-review]').forEach(button=>{button.onclick=()=>{review=+button.dataset.review;openWorkshop();};});
  app.querySelector('#again').onclick=()=>{game=freshProgress();save();explore();};
  app.querySelector('#title').onclick=title;
}
setInterval(()=>{if(game&&review===null&&['explore','work'].includes(mode)&&!document.hidden){game.seconds++;header();if(game.seconds%10===0)save();}},1000);
window.addEventListener('pagehide',()=>{if(game)save();});
title();
