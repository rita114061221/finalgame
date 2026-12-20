// Coordinates are metres. The player is a circle on the floor with axis-separated sliding.
export const obstacles=[[-4.05,-1.95,.9,2.1],[1.7,4.3,-2.75,-1.25],[-1.05,1.05,-3.05,-.95],[-5.8,-3.2,-3.5,-2.5]];
export function stepPosition(position,dx,dz){
 const blocked=(x,z)=>Math.abs(x)>5.55||Math.abs(z)>5.55||obstacles.some(([a,b,c,d])=>x>a-.26&&x<b+.26&&z>c-.26&&z<d+.26);
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
 for(let i=0;i<steps;i++){if(!blocked(position.x+dx/steps,position.z))position.x+=dx/steps;if(!blocked(position.x,position.z+dz/steps))position.z+=dz/steps;}
 return position;
}
export function controls(canvas,camera,isActive,onInteract,onPause){
 const keys=new Set(),stick={x:0,y:0},velocity={x:0,z:0};let yaw=0,pitch=0,drag=null,stickId=null;
 function clear(){keys.clear();stick.x=stick.y=0;velocity.x=velocity.z=0;document.querySelector('#stick i').style.transform='';}
 function turn(dx,dy){yaw-=dx*.003;pitch=Math.max(-1.35,Math.min(1.35,pitch-dy*.003));camera.rotation.set(pitch,yaw,0,'YXZ');}
 document.addEventListener('keydown',e=>{if(!isActive())return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code);}if(e.code==='KeyE'&&!e.repeat)onInteract();if(e.code==='Escape'){e.preventDefault();if(!e.repeat)onPause();}});
 document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clear);
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&isActive())turn(e.movementX,e.movementY);});
 for(const surface of [canvas,document.querySelector('#look')]){
  surface.onpointerdown=e=>{if(!isActive()||document.pointerLockElement)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};surface.setPointerCapture(e.pointerId);};
  surface.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||!isActive())return;turn(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;};
  surface.onpointerup=surface.onpointercancel=()=>{drag=null;};
 }
 const pad=document.querySelector('#stick');
 function joystick(e){const rect=pad.getBoundingClientRect();const x=(e.clientX-rect.left-rect.width/2)/40,y=(e.clientY-rect.top-rect.height/2)/40,n=Math.max(1,Math.hypot(x,y));stick.x=x/n;stick.y=y/n;pad.querySelector('i').style.transform=`translate(${stick.x*30}px,${stick.y*30}px)`;}
 pad.onpointerdown=e=>{if(!isActive()||stickId!==null)return;stickId=e.pointerId;pad.setPointerCapture(stickId);joystick(e);};pad.onpointermove=e=>{if(e.pointerId===stickId)joystick(e);};pad.onpointerup=pad.onpointercancel=()=>{stickId=null;clear();};
 return {clear,look:(y,p)=>{yaw=y;pitch=p;turn(0,0);},update(dt){
  let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.x;
  let z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+stick.y;
  const n=Math.max(1,Math.hypot(x,z));x/=n;z/=n;const smoothing=1-Math.exp(-dt*18);
  velocity.x+=((x*Math.cos(yaw)+z*Math.sin(yaw))*2.3-velocity.x)*smoothing;velocity.z+=((-x*Math.sin(yaw)+z*Math.cos(yaw))*2.3-velocity.z)*smoothing;
  stepPosition(camera.position,velocity.x*dt,velocity.z*dt);return Math.hypot(velocity.x,velocity.z);
 },orientation:()=>({yaw,pitch})};
}
