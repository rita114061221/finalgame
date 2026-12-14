export function setupAudioControls(audio){
 const mute=document.querySelector('#mute'),volume=document.querySelector('#volume');
 function sync(){mute.textContent=audio.muted?'靜音中':'音效';mute.setAttribute('aria-pressed',String(audio.muted));volume.value=audio.volume;}
 mute.onclick=()=>{audio.start();audio.muted=!audio.muted;sync();};
 volume.oninput=event=>{audio.start();audio.volume=+event.target.value;};
 document.querySelector('#audio-settings-button').onclick=()=>{
  const dialog=document.createElement('dialog');dialog.className='audio-settings';dialog.id='audio-settings';
  dialog.innerHTML=`<div class="overlay-heading"><h2>聲音設定</h2><button class="overlay-close" aria-label="關閉聲音設定">關閉 ×</button></div><p>環境聲營造氣氛；測試結果與任務提示也會以文字顯示。</p>${[['master','總音量'],['background','背景音量'],['effects','音效音量']].map(([id,name])=>`<label>${name}<input type="range" data-audio="${id}" min="0" max="1" step=".05" value="${audio.settings[id]}" aria-label="${name}"><output>${Math.round(audio.settings[id]*100)}%</output></label>`).join('')}<button id="settings-mute" aria-pressed="${audio.muted}">${audio.muted?'解除靜音':'全部靜音'}</button><p><small>教學蜂鳴為 880Hz；房間警報為遊戲環境音。</small></p>`;
  document.body.append(dialog);dialog.showModal();
  dialog.querySelectorAll('[data-audio]').forEach(input=>input.oninput=()=>{audio.start();audio.configure(input.dataset.audio,+input.value);input.nextElementSibling.textContent=`${Math.round(input.value*100)}%`;sync();});
  dialog.querySelector('#settings-mute').onclick=event=>{audio.muted=!audio.muted;event.target.textContent=audio.muted?'解除靜音':'全部靜音';event.target.setAttribute('aria-pressed',String(audio.muted));sync();};
  function close(){dialog.close();dialog.remove();}dialog.querySelector('.overlay-close').onclick=close;dialog.oncancel=event=>{event.preventDefault();close();};
 };
 // AudioContext is created only after a real click or keyboard activation.
 document.addEventListener('click',event=>{if(event.target.closest('button')){audio.start();audio.effect('button');}},true);sync();
}
