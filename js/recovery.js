import {sceneEffects} from './adventure-ui.js';
import {projection} from './lost-projection.js';
import {rooms} from './rooms.js';
import {characterSheet} from './scene.js';
const effects=[
 ['冷卻的核心、停止的傳動齒輪','供電繼電器閉合，主管開始輸送能源'],
 ['吊燈熄滅，書架遮住出口','照明恢復，牆刻可讀，書架滑開'],
 ['警報燈異常，鐘擺失速','警報解除，鐘擺恢復規律，隔離閘升起'],
 ['地板刻線黯淡，封印門閉鎖','四條支路連通，封印門開啟']
];
export function recoveryView(level) {
 const room=rooms[level];
 function plate(after){
   const prior=Array.from({length:level},(_,i)=>i);
   const history=after?[...prior,level]:prior;
   const snapshot={level,completed:history,story:{relay:after||level>0,records:history}};
   const gate=projection[level].gate;
   let layers='<img src="'+room.background+'" alt="">'+sceneEffects(snapshot);
   for(const item of [...room.objects].sort((a,b)=>a.depth-b.depth)){
     const open=after&&item.id==='exit';
     if(!after&&level===1&&item.id==='archive')continue;
     const src=item.id==='box'&&after?'assets/interactions/room-'+level+'-box-open.png':item.image;
     layers+='<img class="room-object object-'+item.id+(open?' unlocked':'')+'" style="z-index:'+item.depth+'" alt="" src="'+src+'">';
   }
   return '<div class="comparison-world '+room.theme+'" style="--gate-x:'+gate[0]+'px;--gate-y:'+gate[1]+'px">'+layers+'</div>';
 }
 return '<div class="compare-frame" role="img" aria-label="'+room.name+'修復前後對照"><div class="compare-bad">'+plate(false)+'</div><div class="compare-good">'+plate(true)+'</div><i></i></div><label class="compare-control">拖曳比較修復前後<input aria-label="修復前後分界" type="range" min="0" max="100" value="50"></label><p class="compare-legend"><b>修復前</b> '+effects[level][0]+'<br><b>修復後</b> '+effects[level][1]+'</p>';
}
export function bindComparison(root){
 const range=root.querySelector('.compare-control input');
 const frame=root.querySelector('.compare-frame');
 const fit=()=>frame.style.setProperty('--world-scale',frame.clientWidth/1200);
 fit();
 const observer=new ResizeObserver(fit);observer.observe(frame);
 root.closest('dialog').addEventListener('close',()=>observer.disconnect(),{once:true});
 range.oninput=()=>frame.style.setProperty('--split',range.value+'%');
}
export async function escapeFilm(host){
 const film=document.createElement('div');film.className='escape-final';film.setAttribute('role','img');film.setAttribute('aria-label','四路能量沿地面亮起，封印門開啟，騎士走入晨光');
 film.innerHTML='<div class="escape-ray"></div><img class="escape-gate" src="assets/lost-core/3-gate.png" alt=""><canvas width="96" height="140"></canvas>';
 host.replaceChildren(film);
 const sheet=await characterSheet();if(!sheet||!film.isConnected)return;
 const canvas=film.querySelector('canvas'),ctx=canvas.getContext('2d');
 const frames=[[392,360,155,200],[552,360,145,200],[695,360,155,200],[850,360,160,200],[1010,360,150,200],[1170,360,170,200],[1350,360,180,200]];
 let start;
 function frame(now){
   if(!film.isConnected)return;start??=now;const age=now-start;
   ctx.clearRect(0,0,96,140);const pose=frames[Math.floor(age/120)%frames.length];ctx.drawImage(sheet,...pose,0,10,92,119);
   if(age<3300&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
