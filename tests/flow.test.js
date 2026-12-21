import {questions} from '../js/learning.js';
import {test} from 'node:test';import assert from 'node:assert/strict';import {Window} from 'happy-dom';import fs from 'node:fs';
import {levels} from '../js/levels.js';import {rooms} from '../js/rooms.js';import {findPath} from './navigation.js';
test('four rooms: physical navigation, notes/collection, repair, locked doors, exit, review, replay',async()=>{
 const win=new Window({url:'http://localhost:4173',settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true,disableComputedStyleRendering:true}});
 win.document.write(fs.readFileSync('index.html','utf8').replace(/<script[\s\S]*?<\/script>/g,''));
 let nextFrame,time=performance.now();win.HTMLCanvasElement.prototype.getContext=()=>({clearRect(){},save(){},restore(){},translate(){},scale(){},drawImage(){}});
 win.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};win.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
 const param=()=>({value:0,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({frequency:param(),gain:param(),connect(){},disconnect(){},start(){},stop(){}});
 win.AudioContext=class{constructor(){this.currentTime=0;this.sampleRate=100;this.destination={};}resume(){}createOscillator(){return node();}createGain(){return node();}createBiquadFilter(){return node();}createBufferSource(){return node();}createBuffer(){return{getChannelData:()=>new Float32Array(200)};}};
 win.HTMLImageElement.prototype.decode=()=>Promise.resolve();
 for(const key of ['window','document','localStorage','Image','location'])globalThis[key]=key==='window'?win:win[key];
 globalThis.requestAnimationFrame=fn=>{nextFrame=fn;return 1;};globalThis.cancelAnimationFrame=()=>{};
 const originals={setInterval,clearTimeout,setTimeout};globalThis.setInterval=()=>0;globalThis.clearTimeout=()=>{};globalThis.setTimeout=fn=>{fn();return 0;};globalThis.confirm=()=>true;
 const click=sel=>{const e=win.document.querySelector(sel);assert(e,sel);e.click();};const close=()=>{const dialog=win.document.querySelector('dialog[open]');if(dialog)click(dialog.id==='dialog'?'#closeDialog':'#'+dialog.id+' .overlay-close');};
 const position=()=>{const p=win.document.querySelector('.knight').dataset;return{x:+p.x,y:+p.y};};
function answerQuiz(){while(win.document.querySelector('.assessment')){
 const stage=win.document.querySelector('.assessment').dataset.stage;
 const game=JSON.parse(win.localStorage.getItem('arcane-knight-save'));
 const prompt=win.document.querySelector('.assessment h2').textContent;
 const q=questions(game.learning,stage,game.level).find(q=>q.prompt===prompt);
 [...win.document.querySelectorAll('.choices button')].find(b=>b.getAttribute('aria-label')===q.correct).click();
 if(stage==='check')click('.assessment .primary');
 }}
 function go(room,goal){for(const point of findPath(room,position(),goal)){let n=0;while(Math.hypot(point.x-position().x,point.y-position().y)>3){assert(n++<60,'navigation must progress');const p=position(),dx=point.x-p.x,dy=point.y-p.y;const key=Math.abs(dx)>Math.abs(dy)?dx>0?'d':'a':dy>0?'s':'w';win.dispatchEvent(new win.KeyboardEvent('keydown',{key}));time+=16;nextFrame(time);win.dispatchEvent(new win.KeyboardEvent('keyup',{key}));}}}
 try{await import('../js/main.js');click('#start');answerQuiz();close();
 for(let i=0;i<4;i++){
  const room=rooms[i],object=id=>room.objects.find(o=>o.id===id);assert.equal(+win.document.querySelector('.exploration').dataset.room,i);
  go(room,object('exit'));click('[data-object="exit"]');assert(win.document.querySelector('dialog[open]'));assert.equal(+win.document.querySelector('.exploration').dataset.room,i);close();
  go(room,object('work'));click('[data-object="work"]');assert(!win.document.querySelector('#test'),'must collect first');
  go(room,object('station'));click('[data-object="station"]');close();
  go(room,object('box'));click('[data-object="box"]');await new Promise(setImmediate);
  while(win.document.querySelector('[data-item]')){win.document.querySelector('[data-item]').click();await new Promise(setImmediate);}close();go(room,object('notes'));click('[data-object="notes"]');close();
  go(room,object('work'));const before=position();click('[data-object="work"]');answerQuiz();click('#back');assert(Math.hypot(before.x-position().x,before.y-position().y)<1,'repair returns exact position');click('[data-object="work"]');
  if(i>0)click('#place');if(i===2)click('[data-wire="0"]');
  if(i===1){click('#test');assert(!win.document.querySelector('#feedback').classList.contains('success'));click('#hint');}
  for(const [a,b]of levels[i].solution){click(`[data-id="${a}"]`);click(`[data-id="${b}"]`);}const wiresBefore=JSON.stringify(win.document.querySelector('svg').innerHTML);click('#notebook');assert(win.document.querySelector('#notebook-dialog'));close();assert.equal(JSON.stringify(win.document.querySelector('svg').innerHTML),wiresBefore);click('#test');assert(win.document.querySelector('#feedback').classList.contains('success'));
  if(i===3){assert(win.document.querySelector('#unlock').disabled);const range=win.document.querySelector('#range');range.value='15';range.dispatchEvent(new win.Event('input'));click('#unlock');}else click('#feedback button');
  assert.equal(+win.document.querySelector('.exploration').dataset.room,i,'repair cannot auto-change room');assert(!win.document.querySelector('.result'));
  assert(Math.hypot(before.x-position().x,before.y-position().y)<1);if(i===0){go(room,object('core'));click('[data-object="core"]');close();}
  go(room,object('archive'));click('[data-object="archive"]');close();
  go(room,object('exit'));click('[data-object="exit"]');if(i<3)close();
 }
 assert(win.document.querySelector('.result'));const saved=JSON.parse(win.localStorage.getItem('arcane-knight-save'));assert(saved.escaped);assert.equal(saved.completed.length,4);assert.equal(saved.collected.length,4);assert.equal(saved.notes.length,4);assert.equal(saved.errors.length,1);
 click('#post');answerQuiz();click('[data-review="1"]');click('#back');assert(win.document.querySelector('.result'));click('#again');answerQuiz();close();assert.equal(+win.document.querySelector('.exploration').dataset.room,0);
 const up=win.document.querySelector('[data-move=w]');up.onpointerdown({pointerId:1,preventDefault(){}});const p=position();time+=50;nextFrame(time);assert(position().y<p.y);up.onpointercancel({pointerId:1});const stopped=position();time+=50;nextFrame(time);assert.deepEqual(position(),stopped);
 }finally{Object.assign(globalThis,originals);await win.happyDOM.abort();}
});
