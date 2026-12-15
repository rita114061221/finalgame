import {components,chestContents,chestState,chestStatus,collectComponent,componentImage} from './inventory.js';
import {chapters,mark} from './campaign.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function openChest({game,room,audio,onSave,onChange,onClose}){
 const state=chestState(game,room),dialog=document.createElement('dialog');dialog.className='chest-dialog';dialog.id='chest-dialog';
 dialog.innerHTML=`<div class="overlay-heading"><div><span class="eyebrow">THE ENGINEER’S CACHE</span><h2>魔導元件收納箱</h2></div><button class="overlay-close" aria-label="關閉收納箱">返回房間 ×</button></div><p class="chest-status" role="status"></p><div class="chest-stage"><img class="chest-frame" alt="深色木材、黃銅包邊的機械收納箱" src="assets/interactions/chest-${state.opened?8:0}.png"><div class="chest-items"></div></div><div class="item-inspection"><p id="item-description">點選元件以檢視名稱與功能，再按拾取。已取得的元件會留在工具袋。</p><button id="take-component" disabled>選取箱內元件</button></div><div class="chest-pocket" aria-label="工具袋">工具袋 <span class="pocket-count">${state.taken.length}</span> / ${chestContents[room].length}</div>`;
 document.body.append(dialog);dialog.showModal();audio.setFocus('chest');
 let active=null,busy=false,closed=false;
 const status=dialog.querySelector('.chest-status'),items=dialog.querySelector('.chest-items'),take=dialog.querySelector('#take-component');
 function finish(){if(busy)return;closed=true;dialog.close();dialog.remove();audio.setFocus('explore');onClose();}
 dialog.querySelector('.overlay-close').onclick=finish;dialog.addEventListener('cancel',event=>{event.preventDefault();finish();});
 function render(){
  dialog.dataset.state=chestStatus(game,room);status.textContent=state.taken.length===chestContents[room].length?'箱內已空 · 所有元件已收入工具袋':`收納箱已開啟 · 尚有 ${chestContents[room].length-state.taken.length} 個元件`;
  let lining=dialog.querySelector('.lining');
  if(!lining && dialog.dataset.state==='empty' && game.story.mode==='adventure'){
    lining=document.createElement('button');lining.className='lining';dialog.querySelector('.chest-pocket').before(lining);
    function showLining(){
      const held=game.story.keepsakes.includes(room);
      lining.disabled=held;lining.textContent=held?'證物已收藏 · '+chapters[room].keepsake:'打開箱底夾層 · 取出封存證物';
    }
    lining.onclick=()=>{mark(game.story.keepsakes,room);audio.effect('pickup');onSave();onChange();showLining();dialog.querySelector('#item-description').textContent=chapters[room].keepsake+'：'+chapters[room].keepsakeText;};showLining();
  }
  const list=chestContents[room];items.innerHTML=list.map((id,index)=>state.taken.includes(id)?'':`<button class="chest-component" data-item="${id}" style="--item-x:${list.length===1?50:34+index*(32/(list.length-1))}%;--item-y:${id==='jumper'?72:71}%" aria-label="檢視 ${components[id].name}" aria-describedby="item-description"><img src="${componentImage(id)}" alt="${components[id].name}"></button>`).join('');
  items.querySelectorAll('[data-item]').forEach(button=>{
   function inspect(){if(busy)return;active=button.dataset.item;items.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b===button));dialog.querySelector('#item-description').textContent=`${components[active].name} — ${components[active].info}`;take.disabled=false;take.textContent=`拾取 ${components[active].name}`;}
   button.onclick=inspect;button.onpointerenter=event=>{if(event.pointerType==='mouse')inspect();};button.onfocus=inspect;
  });
 }
 take.onclick=async()=>{
  if(busy||!active||state.taken.includes(active))return;
  busy=true;take.disabled=true;dialog.querySelector('.overlay-close').disabled=true;const id=active,button=items.querySelector(`[data-item="${id}"]`),rect=button.getBoundingClientRect(),target=dialog.querySelector('.chest-pocket').getBoundingClientRect();
  audio.effect('pickup');status.textContent=`正在收起 ${components[id].name}…`;
  const animation=button.animate?.([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${target.x+target.width/2-rect.x-rect.width/2}px),calc(-50% + ${target.y-rect.y}px)) scale(.2)`,opacity:0}],{duration:reduced()?0:480,easing:'ease-in',fill:'forwards'});
  animation?.finished?.catch(()=>{});
  await wait(reduced()?0:480);animation?.cancel();
  collectComponent(game,room,id);onSave();onChange();active=null;busy=false;dialog.querySelector('.overlay-close').disabled=false;render();
  dialog.querySelector('.pocket-count').textContent=state.taken.length;dialog.querySelector('#item-description').textContent=`已取得 ${components[id].name}。${state.taken.length===chestContents[room].length?'現在可前往維修桌。':'其餘元件可稍後返回拾取。'}`;take.textContent='選取箱內元件';take.disabled=true;
 };
 if(state.opened){render();return;}
 busy=true;dialog.querySelector('.overlay-close').disabled=true;dialog.dataset.state='opening';status.textContent='機械鎖已解除 · 箱蓋正在開啟';audio.effect('chest');
 // Preload the fixed-camera Blender frames before playing the articulated lid.
 const frames=Array.from({length:9},(_,i)=>{const image=new Image();image.src=`assets/interactions/chest-${i}.png`;return image;});
 (async()=>{
  await Promise.all(frames.map(image=>image.decode?.().catch(()=>{})??Promise.resolve()));
  if(closed)return;
  for(let frame=1;frame<=8;frame++){dialog.querySelector('.chest-frame').src=frames[frame].src;await wait(reduced()?0:90);}
  state.opened=true;busy=false;dialog.querySelector('.overlay-close').disabled=false;onSave();onChange();render();
 })();
}
