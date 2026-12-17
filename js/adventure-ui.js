import {chapters,mark,objective,apparatusOn,suppliesActive,passageOpen} from './campaign.js';
import {projection} from './lost-projection.js';

const systemNames=['能源','照明','警報','感測'];
const sceneImage=(level,suffix)=>'assets/lost-core/'+level+'-'+suffix+'.png';
function positioned(css,point,content='') {
  return '<div aria-hidden="true" class="world-detail '+css+'" style="left:'+point[0]+'px;top:'+point[1]+'px">'+content+'</div>';
}
export function sceneEffects(game){
  const i=game.level,p=projection[i],on=apparatusOn(game,i),up=suppliesActive(game,i);
  const restored='<img class="room-base relit '+(on?'visible':'')+'" src="'+sceneImage(i,'restored')+'" alt="">';
  // These overlays share the camera projection of their physical Blender fixtures.
  const effects=[
    ()=>positioned('turbine '+(on?'turning':''),p.gear,'<i></i><i></i><i></i>')+positioned('vapour', [236,208],'<i></i><i></i>'),
    ()=>positioned('chandelier '+(on?'burning':''),p.lamp)+(on?positioned('wall-etching',[p.archive.x,p.archive.y-93],'三線共軌 · 轉接鐘塔'):'')+positioned('index-pilot '+(up?'lit':''),[projection[i].station.x,projection[i].station.y-66]),
    ()=>positioned('pendulum '+(on?'steady':'erratic'),p.clock,'<i></i>')+positioned('red-beacon '+(on?'quiet':''),p.crystal),
    ()=>positioned('seal-halo '+(on?'sealing':'') ,p.gate)+positioned('test-lamp '+(up?'lit':''),[projection[i].station.x,projection[i].station.y-72])
  ];
  const paths=['M600 322 V415 H907 V272','M730 394 H835 V317 H928','M456 365 V427 H603 V320','M741 345 L716 390 L596 464 L414 386 L600 269 L777 368 L945 259'];
  return restored+'<svg class="energy-path '+(on?'energised':'')+'" viewBox="0 0 1200 800" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'+effects[i]()+positioned('core-glow '+(on?'glowing':''),p.crystal);
}
export function questContent(game){
  const ch=chapters[game.level],s=game.story,i=game.level;
  const steps=[[s.stations.includes(i),ch.tool],[game.notes.includes(i),'研究手冊'],[game.collected.includes(i),'電子元件']];
  if(s.mode==='adventure') steps.push([s.keepsakes.includes(i),'箱底證物'],[s.diagnosed.includes(i),'量測與診斷']);
  steps.push([game.completed.includes(i),'電路修復'],[s.records.includes(i),ch.discovery],[passageOpen(game,i),'出口機關']);
  return '<h3>'+ch.name+'</h3><p>'+objective(game,i)+'</p><ul>'+steps.map(([ok,label])=>'<li>'+(ok?'✓ ':'○ ')+label+'</li>').join('')+'</ul><p>事故檔案 '+s.records.length+' / 4</p><button id="journal">查閱旅程紀錄</button>'+(passageOpen(game,i)?'<button id="compare">比較修復前後</button>':'')+'<button id="home">儲存並返回標題</button>';
}
export function journal(game){
  const s=game.story;
  return '<div class="journey-log">'+chapters.map((ch,i)=>'<article><h3>'+ch.name+'</h3><p>'+[s.stations.includes(i)?ch.tool:'工具待尋', game.completed.includes(i)?systemNames[i]+'已修復':'電路待修',passageOpen(game,i)?'出口已解鎖':'出口封鎖'].join(' · ')+'</p>'+(s.records.includes(i)?'<p><b>'+ch.discovery+'</b><br>'+ch.archiveText+'</p>':'<p>尚未取得事故紀錄</p>')+(s.diagnosed.includes(i)?'<p>巡檢附頁 · '+ch.diagnostic.probes[ch.diagnostic.evidence].join('：')+'。'+ch.diagnostic.reason+'</p>':'')+(s.keepsakes.includes(i)?'<p>'+ch.keepsake+'：'+ch.keepsakeText+'</p>':'')+'</article>').join('')+'</div>';
}
export function cinematic(kind,level=0){
  const names=['供電','照明','警報','測距'];
  return '<div class="story-film '+kind+'" role="img" aria-label="'+(kind==='prologue'?'四道安全閘門先後封閉':'四道封鎖解除，騎士穿過出口')+'">'+names.map((name,i)=>'<div style="--order:'+i+';background-image:url('+sceneImage(i,'base')+')"><span>'+name+'</span></div>').join('')+'</div>';
}
export function diagnose(game,audio,onSave,onSuccess,onAttempt=()=>{}){
  const i=game.level,ch=chapters[i],task=ch.diagnostic,measured=new Set();
  const panel=document.createElement('dialog');panel.className='diagnostic-panel';
  panel.innerHTML='<h2>'+task.label+'</h2><p>'+task.fixture+'</p><p class="evidence-source">箱內證物 · '+ch.keepsake+'<br>'+ch.keepsakeText+'</p><fieldset><legend>選擇量測位置</legend>'+task.probes.map(([name],j)=>'<button data-probe="'+j+'">'+name+'</button>').join('')+'</fieldset><output class="meter" aria-live="polite">等待探頭接觸</output><fieldset><legend>根據讀值判斷處置</legend>'+task.actions.map((action,j)=>'<button data-fix="'+j+'">'+action+'</button>').join('')+'</fieldset><p role="status" class="diagnostic-feedback"></p><button class="overlay-close">返回房間</button>';
  document.body.append(panel);panel.showModal();audio.setFocus('work');
  const feedback=panel.querySelector('.diagnostic-feedback');
  panel.querySelectorAll('[data-probe]').forEach(button=>button.onclick=()=>{
    const n=Number(button.dataset.probe);measured.add(n);button.setAttribute('aria-pressed','true');audio.effect('insert');
    panel.querySelector('.meter').textContent=task.probes[n].join('　');feedback.textContent='';
  });
  panel.querySelectorAll('[data-fix]').forEach(button=>button.onclick=()=>{
    onAttempt({ok:measured.has(task.evidence)&&Number(button.dataset.fix)===task.answer,action:Number(button.dataset.fix),measured:[...measured]});
    if(!measured.has(task.evidence)){feedback.textContent='證據還不足。再比較另一個測點，找出支持處置的讀值。';return;}
    if(Number(button.dataset.fix)!==task.answer){feedback.textContent='這個處置和測量結果不符。重新比較讀值後可再試。';audio.effect('failure');return;}
    mark(game.story.diagnosed,i);onSave();audio.success();close();onSuccess(task.reason);
  });
  function close(){panel.close();panel.remove();audio.setFocus('explore');}
  panel.querySelector('.overlay-close').onclick=close;panel.oncancel=e=>{e.preventDefault();close();};
}
