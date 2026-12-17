import {newLearning} from '../js/learning.js';
import {quiz,dashboard} from '../js/learning-ui.js';
import {characterSheet} from '../js/scene.js';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {controls} from './controls.js';
import {AudioEngine} from '../js/audio.js';
import {workshop} from '../js/workshop.js';
import {openNotebook} from '../js/notebook.js';
import {components,componentImage} from '../js/inventory.js';
import {evaluate} from '../js/circuit.js';
import {surfaceTexture} from './materials.js';

const $=id=>document.getElementById(id),saveKey='arcane-prototype3d-v1';
// Activate touch buttons on release, including browsers that suppress a compatibility click after dragging.
const touchActivations=new WeakMap();
document.addEventListener('pointerup',event=>{
 const button=event.target.closest('button');
 if(event.pointerType!=='touch'||!button||button.disabled)return;
 touchActivations.set(button,performance.now());event.preventDefault();button.click();
});
document.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(event.isTrusted&&button&&performance.now()-(touchActivations.get(button)??-1000)<500){event.preventDefault();event.stopImmediatePropagation();}
},true);
const initial=()=>({opened:false,taken:[],notes:false,record:false,repaired:false,powered:false,escaped:false,circuit:{wires:[],placed:true},position:{x:0,z:4.5},yaw:0,pitch:0,seconds:0});
let game=initial();try{game={...game,...JSON.parse(localStorage.getItem(saveKey)||'{}')};}catch{}
game.learning??=newLearning('classroom',0);
const audio=new AudioEngine(),scene=new THREE.Scene();scene.background=new THREE.Color('#18222e');scene.fog=new THREE.Fog('#18222e',10,24);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.06,35);camera.position.set(game.position.x,1.65,game.position.z);scene.add(camera);
let renderer,room,hands,target=null,highlight=null,mode='loading',action=null,transition=null,returnPose=null;
const aimRay=new THREE.Raycaster(),ray=new THREE.Raycaster(),clock=new THREE.Clock(),durations=[],nodes={};
const sunlight=new THREE.DirectionalLight('#f2dfbb',2.3);sunlight.position.set(2,7,4);scene.add(sunlight,new THREE.HemisphereLight('#c0d5fa','#344254',2.0));
const coreLight=new THREE.PointLight('#4273f0',game.powered?12:2,7,2);coreLight.position.set(0,2,-2);scene.add(coreLight);
const input=controls($('world'),camera,()=>mode==='explore',interact,pause);input.look(game.yaw,game.pitch);
const view=camera.clone(),actor=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));scene.add(actor);
actor.center.set(.5,0);actor.scale.set(1.04,1.62,1);
const art=document.createElement('canvas');art.width=155;art.height=200;const brush=art.getContext('2d');
const texture=new THREE.CanvasTexture(art);texture.colorSpace=THREE.SRGBColorSpace;actor.material.map=texture;
let sheet=null,speedNow=0,closeUp=false,cinema=0;
characterSheet().then(value=>sheet=value);
const chestView=new THREE.Vector3(-3,2.55,2.4),chestAim=new THREE.Vector3(-3,.87,1.5),desired=new THREE.Vector3(),aim=new THREE.Vector3();
const closeChest=document.createElement('button');closeChest.id='leave-chest';closeChest.textContent='返回探索';closeChest.hidden=true;document.body.append(closeChest);
let hoveredItem=null;
function hoverItem(item){
 if(hoveredItem===item)return;
 if(hoveredItem){hoveredItem.position.y-=.025;for(const [material,color] of hoveredItem.userData.glow)material.emissive.copy(color);}
 hoveredItem=item;
 if(item){item.position.y+=.025;for(const [material] of item.userData.glow)material.emissive.setRGB(.04,.16,.36);}
 $('world').style.cursor=item?'pointer':'';
}
function inspectChest(){mode='chest';release();closeUp=true;closeChest.hidden=false;document.body.classList.add('inspecting');$('prompt').textContent='直接點選箱內元件，收入工具袋';}
function leaveChest(){hoverItem(null);closeUp=false;closeChest.hidden=true;document.body.classList.remove('inspecting');mode='explore';input.clear();}
closeChest.onclick=leaveChest;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&closeUp&&mode==='chest')leaveChest();});
function chestPick(e){
 if(mode!=='chest')return;const point=new THREE.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
 ray.setFromCamera(point,view);ray.far=6;
 const objects=Object.keys(components).map(id=>nodes[id]).filter(o=>o?.visible);
 const hit=ray.intersectObjects(objects,true)[0];if(!hit){hoverItem(null);$('prompt').textContent='直接點選箱內元件，收入工具袋';return;}
 let o=hit.object;while(o&&!components[o.name])o=o.parent;if(!o)return;
 if(e.type==='pointermove'){hoverItem(o);$('prompt').textContent=labels[o.name];return;}
 hoverItem(null);
 const flying=document.createElement('img');flying.src=componentImage(o.name);flying.className='pickup-flight';flying.style.left=e.clientX+'px';flying.style.top=e.clientY+'px';document.body.append(flying);
 const destination=$('bag').getBoundingClientRect();const flight=flying.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate('+(destination.left-e.clientX)+'px,'+(destination.top-e.clientY)+'px) scale(.15)',opacity:0}],{duration:600});flight.onfinish=()=>flying.remove();
 target=o.name;mode='explore';interact();
}
$('world').addEventListener('pointerup',chestPick);$('world').addEventListener('pointermove',chestPick);
const labels={chest:'木製收納箱 · 開啟箱蓋',notes:'研究手冊 · 拿起閱讀',work:'電路工作桌 · 俯視維修',core:'中央核心 · 合上供電繼電器',door:'機械門 · 前往出口',record:'能源控制紀錄 · 閱讀'};
for(const id of ['uno','breadboard','jumper','led','resistor'])labels[id]=components[id].name+' · '+components[id].info;
function save(){
 if(!evaluate(0,game.circuit.wires,true).ok){game.repaired=false;game.powered=false;game.escaped=false;}
 if(returnPose){game.position={x:returnPose.position.x,z:returnPose.position.z};}else game.position={x:camera.position.x,z:camera.position.z};Object.assign(game,input.orientation());try{localStorage.setItem(saveKey,JSON.stringify(game));}catch{}
}
function notify(text){$('notice').textContent=text;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('notice').textContent='',4500);}
function quest(){
 $('quest').textContent=game.escaped?'能源機房已解除封鎖':game.powered?'前往機械門，親自離開機房':game.repaired?'接線測試通過，啟動中央能源核心':!game.notes?'尋找書架上的研究手冊':!['uno','breadboard','jumper'].every(id=>game.taken.includes(id))?'從箱內逐件拾取 Arduino、麵包板與跳線':!game.record?'讀取北側牆面的能源控制紀錄':'到工作桌接通 5V 與 GND';
 $('book').disabled=!game.notes;
}
function release(){input.clear();document.exitPointerLock?.();}
function pause(){if(mode!=='explore')return;mode='paused';release();save();audio.setFocus('notebook');$('menu').showModal();}
function record(type,detail={}){game.learning.events.push({type,room:0,at:Date.now(),...detail});save();}
function assess(stage,done){mode='quiz';release();document.body.classList.add('working');$('bench').hidden=false;quiz($('bench'),game.learning,stage,0,save,()=>{document.body.classList.remove('working');$('bench').hidden=true;$('bench').replaceChildren();done();});}
function report(){try{localStorage.setItem('arcane-report-'+game.learning.id,JSON.stringify(game.learning));}catch{}mode='report';release();const area=$('bench');area.hidden=false;document.body.classList.add('working');dashboard(area,game,{again:()=>{game=initial();game.learning=newLearning('classroom',0);camera.position.set(0,1.65,4.5);input.look(0,0);save();location.reload();},home:()=>location.assign(new URL('index.html',document.baseURI).href)});}
function resume(){mode='explore';$('menu').close();audio.start();audio.setRoom(0,game.powered);audio.setFocus('explore');
 if(game.learning.phase==='pre'){assess('pre',()=>{game.learning.phase='play';save();mode='explore';});return;}
 if(game.learning.phase==='post'){assess('post',()=>{game.learning.phase='report';save();report();});return;}
 if(game.learning.phase==='report'){report();return;}
 if(matchMedia('(pointer:fine)').matches)$('world').requestPointerLock?.()?.catch?.(()=>notify('可按住畫面拖曳轉向'));}

document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='explore')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function message(html){mode='dialog';release();$('message-body').innerHTML=html;$('message').showModal();audio.setFocus('notebook');}
function closeMessage(){ $('message').close();if(game.escaped&&game.learning.phase==='play'){game.learning.phase='post';save();resume();return;}mode='explore';audio.setFocus('explore');input.clear(); }
$('message-close').onclick=closeMessage;$('message').oncancel=e=>{e.preventDefault();closeMessage();};
function notebook(){record('book');const prior=mode;mode='notebook';release();openNotebook({unlocked:[0],audio,onClose:()=>{mode=prior;input.clear();}});}
function animateHands(kind,done){mode='action';input.clear();action={kind,elapsed:0,done};}
function interact(){
 if(mode!=='explore'||!target)return;
 const id=target;
 if(id==='chest'){
  if(game.opened){inspectChest();return;}
  audio.effect('chest');animateHands('chest',()=>{game.opened=true;save();inspectChest();});
 }else if(components[id]){
  if(!game.opened||game.taken.includes(id))return;
  animateHands('pickup',()=>{game.taken.push(id);nodes[id].visible=false;audio.effect('pickup');quest();save();notify('已拾取 '+components[id].name);if(closeUp)mode='chest';});
 }else if(id==='notes'){
  animateHands('book',()=>{game.notes=true;save();quest();notebook();});
 }else if(id==='record'){
  game.record=true;save();quest();message('<h2>被切斷的控制線</h2><p>主供電的兩條線被拔除。先讓 Arduino 5V 接入 P 軌，GND 接入 N 軌，再於中央核心合上繼電器。</p><p>兩條電源軌彼此隔離。將它們直接相接會造成短路。</p>');
 }else if(id==='work'){
  if(!game.notes||!game.record||!['uno','breadboard','jumper'].every(id=>game.taken.includes(id))){notify('先讀取手冊與控制紀錄，並取得 Arduino、麵包板及跳線。');return;}
  returnPose={position:camera.position.clone(),quaternion:camera.quaternion.clone()};mode='transition';release();audio.setFocus('work');
  transition={time:0,from:camera.position.clone(),to:new THREE.Vector3(3,3.3,-2),rotation:camera.quaternion.clone(),end:new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)),done:showBench};
 }else if(id==='core'){
  if(!game.repaired||!evaluate(0,game.circuit.wires,true).ok){notify('先到工作桌完成供電電路並測試。');return;}
  game.powered=true;audio.setRoom(0,true);audio.effect('unlock');save();quest();notify('能源恢復，核心發光，機械門正在升起。');
 }else if(id==='door'){
  if(!game.powered){notify('機械門鎖定，請先恢復核心能源。');return;}
  game.escaped=true;save();quest();audio.success();mode='cinema';release();cinema=0;setTimeout(()=>message('<div class="portrait"></div><h2>能源機房已解除封鎖</h2><p>你找回研究手冊、建立 5V 與 GND 的獨立供電軌，並親自啟動核心。</p><p>探索時間 '+Math.floor(game.seconds/60)+' 分 '+Math.floor(game.seconds%60)+' 秒 · 元件 '+game.taken.length+' / 5</p><p>第一間 3D 房間完成。可繼續探索或從設定重新開始。</p>'),1800);
 }
}
function showBench(){
 if(!game.learning.cleared.includes(0)){assess('check',()=>{game.learning.cleared.push(0);save();showBench();});return;}record('bench');
 mode='work';hands.visible=false;document.body.classList.add('working');$('bench').hidden=false;
 workshop($('bench'),{level:0,state:game.circuit,audio,onNotebook:()=>notebook(),onChange:save,onHint:()=>record('hint',{stage:Math.min(3,game.circuit.hints)}),onTest:r=>record('test',{...r,wires:structuredClone(game.circuit.wires)}),onComplete:()=>{game.repaired=true;record('complete');save();back();},onBack:back});
}
function back(){
 save();$('bench').hidden=true;document.body.classList.remove('working');mode='transition';
 transition={time:0,from:camera.position.clone(),to:returnPose.position,rotation:camera.quaternion.clone(),end:returnPose.quaternion,done:()=>{returnPose=null;mode='explore';hands.visible=true;audio.setFocus('explore');audio.setRoom(0,game.powered);quest();save();}};
}
$('pause').onclick=pause;$('resume').onclick=resume;$('menu').oncancel=e=>{e.preventDefault();if(room)resume();};$('interact').onclick=interact;
$('book').onclick=()=>{if(mode==='explore'&&game.notes)notebook();};
$('bag').onclick=()=>{if(mode==='explore')message('<h2>工程工具袋</h2><ul>'+game.taken.map(id=>'<li><img src="'+componentImage(id)+'" alt=""><span>'+components[id].name+'<br>'+components[id].info+'</span></li>').join('')+'</ul><p>'+game.taken.length+' / 5 件 · 元件可隨時繼續拾取</p>');};
$('restart').onclick=()=>{if(confirm('清除 3D 原型進度並重新開始？')){game=initial();game.learning=newLearning('classroom',0);camera.position.set(0,1.65,4.5);input.look(0,0);save();location.reload();}};
for(const [id,key] of [['volume','master'],['ambient','background'],['effects','effects']]){$(id).value=audio.settings[key];$(id).oninput=e=>audio.configure(key,e.target.value);}
$('mute').checked=audio.muted;$('mute').onchange=e=>audio.configure('muted',e.target.checked);
try{const prefs=JSON.parse(localStorage.getItem(saveKey+'-settings')||'{}');$('bob').checked=prefs.bob??!matchMedia('(prefers-reduced-motion: reduce)').matches;$('quality').value=prefs.quality||'low';}catch{}
function resize(){if(!renderer)return;renderer.setPixelRatio($('quality').value==='low'?1:Math.min(1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
for(const id of ['bob','quality'])$(id).onchange=()=>{resize();try{localStorage.setItem(saveKey+'-settings',JSON.stringify({bob:$('bob').checked,quality:$('quality').value}));}catch{}};
window.addEventListener('resize',resize);window.addEventListener('pagehide',()=>{save();audio.destroy();});
let spatial;
function spatialSound(){
 if(!audio.ctx||spatial)return;
 const ctx=audio.ctx,osc=ctx.createOscillator(),gain=ctx.createGain(),panner=ctx.createPanner();osc.frequency.value=52;gain.gain.value=.045;panner.panningModel='HRTF';panner.distanceModel='inverse';panner.refDistance=1;panner.maxDistance=12;panner.positionX.value=0;panner.positionY.value=1.7;panner.positionZ.value=-2;osc.connect(gain).connect(panner).connect(audio.background);osc.start();spatial={gain,panner};
}
function selectTarget(){
 target=null;if(highlight){highlight.material.emissive.copy(highlight.old);highlight=null;}
 ray.setFromCamera(new THREE.Vector2(0,0),camera);ray.far=2.8;
 const hits=ray.intersectObject(room,true).filter(hit=>{let o=hit.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});
 if(hits.length&&camera.position.distanceTo(hits[0].point)<=2.8){let object=hits[0].object;while(object&&!(object.name in labels)&&object.name!=='lid')object=object.parent;if(object){target=object.name==='lid'?'chest':object.name;if(components[target]&&(!game.opened||game.taken.includes(target)))target=null;
  const material=hits[0].object.material;if(target&&material?.emissive){highlight={material,old:material.emissive.clone()};material.emissive.setRGB(.12,.08,.015);}
 }}
 // Once the gate rises, its threshold remains an interactable exit.
 if(!target&&game.powered&&camera.position.distanceTo(new THREE.Vector3(4.7,1.65,-5.4))<2){const forward=new THREE.Vector3();camera.getWorldDirection(forward);if(forward.z<-.5)target='door';}
 $('prompt').textContent=target?labels[target]+' · E／互動':'靠近設備，將準星對準物件';$('interact').disabled=!target;
}
let elapsed=0;
function frame(){
 requestAnimationFrame(frame);const raw=clock.getDelta(),dt=Math.min(.05,raw);elapsed+=dt;
 if(raw<.25){durations.push(raw*1000);if(durations.length>600)durations.shift();}
 if(mode==='explore'){
  const speed=input.update(dt);speedNow=speed;camera.position.y=1.65+($('bob').checked?Math.sin(elapsed*9)*.018*Math.min(speed,1):0);game.seconds+=raw;selectTarget();
 }
 if(!document.hidden&&['explore','action','work','chest'].includes(mode))game.learning.time[0]+=Math.min(raw,.25);
 if(mode==='action'){
  action.elapsed+=dt;const progress=Math.min(1,action.elapsed/.8);hands.position.y=Math.sin(progress*Math.PI)*.14;hands.position.z=-Math.sin(progress*Math.PI)*.22;
  if(action.kind==='chest')nodes.lid.rotation.x=-progress*1.75;
  if(action.kind==='pickup'&&target&&nodes[target]){nodes[target].position.y+=dt*.4;if(closeUp)nodes[target].position.x+=dt*.35;}
  if(action.kind==='book')nodes.notes.position.y=Math.sin(progress*Math.PI)*.2;
  if(progress===1){hands.position.set(0,0,0);mode='explore';const done=action.done;action=null;done();}
 }
 if(transition){transition.time+=dt;const t=Math.min(1,transition.time/.75),s=t*t*(3-2*t);camera.position.lerpVectors(transition.from,transition.to,s);camera.quaternion.slerpQuaternions(transition.rotation,transition.end,s);hands.position.y=Math.sin(t*Math.PI)*.1;if(t===1){const done=transition.done;transition=null;hands.position.y=0;done();}}
 if(room){coreLight.intensity=THREE.MathUtils.damp(coreLight.intensity,game.powered?12:2,2,dt);nodes.door.position.y=THREE.MathUtils.damp(nodes.door.position.y,game.powered?3.4:0,2,dt);if(game.powered)nodes.gear.rotation.x+=dt*.35; }
 spatialSound();if(audio.ctx&&spatial){const listener=audio.ctx.listener;listener.positionX.value=camera.position.x;listener.positionY.value=camera.position.y;listener.positionZ.value=camera.position.z;const v=new THREE.Vector3();camera.getWorldDirection(v);listener.forwardX.value=v.x;listener.forwardY.value=v.y;listener.forwardZ.value=v.z;}
 const third=mode==='explore'||mode==='paused'||mode==='cinema'||mode==='action'&&!closeUp;
 actor.visible=third;hands.visible=!third&&!closeUp&&mode!=='work';
 actor.position.set(camera.position.x,0,camera.position.z);
 if(mode==='cinema'){cinema=Math.min(1,cinema+dt/1.6);actor.position.z-=cinema*1.7;}
 if(sheet&&third){const frames=[392,552,695,850,1010,1170,1350],index=(speedNow>.12||mode==='cinema')?Math.floor(elapsed*7)%7:0;brush.clearRect(0,0,155,200);brush.drawImage(sheet,frames[index],360,145,200,0,0,155,200);texture.needsUpdate=true;}
 view.aspect=camera.aspect;view.updateProjectionMatrix();
 if(closeUp){desired.copy(chestView).sub(chestAim).multiplyScalar(Math.max(1,.84/view.aspect)).add(chestAim);aim.copy(chestAim);}
 else if(third){const dir=camera.getWorldDirection(new THREE.Vector3());aimRay.set(camera.position,dir);aimRay.far=3;const surface=aimRay.intersectObject(room,true).find(hit=>{for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;return true;});aim.copy(camera.position).addScaledVector(dir,surface?.distance??3);desired.copy(camera.position).addScaledVector(dir,-2.35);desired.y=Math.min(3.95,Math.max(2.0,desired.y+.65));desired.x=THREE.MathUtils.clamp(desired.x,-5.7,5.7);desired.z=THREE.MathUtils.clamp(desired.z,-5.7,5.7);}
 else{desired.copy(camera.position);aim.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()));}
 view.position.lerp(desired,1-Math.exp(-dt*12));view.lookAt(aim);renderer.render(scene,view);
}
$('menu').showModal();
try{
 renderer=new THREE.WebGLRenderer({canvas:$('world'),antialias:false,powerPreference:'low-power'});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;resize();
 const loader=new GLTFLoader(),[world,arms]=await Promise.all([loader.loadAsync(new URL('./assets/energy-room.glb',import.meta.url).href),loader.loadAsync(new URL('./assets/gauntlets.glb',import.meta.url).href)]);
 room=world.scene;hands=arms.scene;hands.scale.setScalar(.68);scene.add(room);camera.add(hands);
 room.traverse(object=>{nodes[object.name]=object;if(object.isMesh)object.material=object.material.clone();});
 for(const id of ['uno','breadboard','jumper','led','resistor']){
  const glow=[];
  nodes[id].traverse(part=>{if(part.material?.emissive){part.material=part.material.clone();glow.push([part.material,part.material.emissive.clone()]);}});
  nodes[id].userData.glow=glow;
  nodes[id].position.y+=.23;
  const bounds=new THREE.Box3().setFromObject(nodes[id]),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  const hitArea=new THREE.Mesh(new THREE.BoxGeometry(size.x+.09,Math.max(.15,size.y),size.z+.09),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hitArea.position.copy(nodes[id].worldToLocal(center));nodes[id].add(hitArea);
 }
 const tray=new THREE.Mesh(new THREE.BoxGeometry(1.76,.06,.86),new THREE.MeshStandardMaterial({color:'#223a77',roughness:.9}));tray.position.set(-3,.79,1.5);nodes.chest.add(tray);
 const rockTexture=surfaceTexture(),woodTexture=surfaceTexture(true);
 room.traverse(object=>{if(!object.isMesh)return;const name=object.material.name;if(name.includes('limestone')||name.includes('steel'))object.material.map=rockTexture;if(name.includes('oak'))object.material.map=woodTexture;});
 const gearPivot=new THREE.Vector3(-5.5,2.5,0);nodes.gear.position.copy(gearPivot);for(const child of nodes.gear.children)child.position.sub(gearPivot);nodes.gear.rotation.z=Math.PI/2;
 nodes.lid.rotation.x=game.opened?-1.75:0;for(const id of game.taken)if(nodes[id])nodes[id].visible=false;
 quest();$('resume').disabled=false;$('resume').textContent='進入能源機房';$('load-status').textContent='模型已就緒';mode='paused';frame();
 // Read-only diagnostics for device profiling and reproducible browser verification.
 window.prototypeDiagnostics=()=>({mode,target,items:Object.fromEntries(['uno','breadboard','jumper','led','resistor'].map(id=>{const v=new THREE.Box3().setFromObject(nodes[id]).getCenter(new THREE.Vector3()).project(view);return [id,[(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]]})),position:camera.position.toArray(),orientation:input.orientation(),state:structuredClone(game),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frames:durations.length,medianFrameMs:[...durations].sort((a,b)=>a-b)[Math.floor(durations.length/2)],renderer:renderer.getContext().getParameter(renderer.getContext().RENDERER)});
 setInterval(()=>{if(mode==='explore'||mode==='work')save();},2500);
}catch(error){$('load-status').textContent='無法啟動 3D。請使用支援 WebGL 2 的瀏覽器，確認硬體加速已啟用後重新載入。'+error.message;console.error(error);}
