import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {levels} from '../js/levels.js';
import fs from 'node:fs';

test('DOM integration: explore, collect, wire, repair all levels, escape, review and restart',async()=>{
 const win=new Window({url:'http://localhost:4173',settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true,disableComputedStyleRendering:true}});
 win.document.write(fs.readFileSync('index.html','utf8').replace(/<script[\s\S]*?<\/script>/g,''));
 let nextFrame,time=performance.now();
 const mockCtx={clearRect(){},save(){},restore(){},translate(){},scale(){},drawImage(){}};
 win.HTMLCanvasElement.prototype.getContext=()=>mockCtx;
 win.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 win.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
 class AudioContext{constructor(){this.currentTime=0;this.destination={};}resume(){}createOscillator(){return {frequency:{},connect(){},start(){},stop(){}};}createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}}
 win.AudioContext=AudioContext;
 for(const key of ['window','document','localStorage','Image'])globalThis[key]=key==='window'?win:win[key];
 globalThis.requestAnimationFrame=fn=>{nextFrame=fn;return 1;};globalThis.cancelAnimationFrame=()=>{};
 const realInterval=globalThis.setInterval,realTimeout=globalThis.setTimeout;
 globalThis.setInterval=()=>0;globalThis.clearTimeout=()=>{};globalThis.setTimeout=fn=>{fn();return 0;};globalThis.confirm=()=>true;
 const click=sel=>{const e=win.document.querySelector(sel);assert(e,`element ${sel} exists`);e.click();};
 const close=()=>{if(win.document.querySelector('dialog[open]'))click('#closeDialog');};
 const move=(direction,frames)=>{win.dispatchEvent(new win.KeyboardEvent('keydown',{key:direction}));for(let i=0;i<frames;i++){time+=50;nextFrame(time);}win.dispatchEvent(new win.KeyboardEvent('keyup',{key:direction}));};
 try{
 await import('../js/main.js');click('#start');close();
 move('d',48);click('[data-object="work"]');assert(win.document.querySelector('#test'));
 for(let level=0;level<4;level++){
  if(level>0){close();move('a',25);click('[data-object="box"]');close();move('d',25);click('[data-object="work"]');click('#place');}
  if(level===1){click('#test');assert.match(win.document.querySelector('#feedback').textContent,/完整/);click('#hint');assert.match(win.document.querySelector('#hintbox').textContent,/提示 1/);}
  if(level===2){click('[data-wire="0"]');}
  for(const [a,b]of levels[level].solution){click(`[data-id="${a}"]`);click(`[data-id="${b}"]`);}
  assert.equal(win.document.querySelectorAll('.wire').length,levels[level].solution.length);
  click('#test');assert(win.document.querySelector('#feedback').classList.contains('success'));
  if(level===3){assert(win.document.querySelector('#unlock').disabled);const range=win.document.querySelector('#range');range.value='15';range.dispatchEvent(new win.Event('input'));assert(!win.document.querySelector('#unlock').disabled);click('#unlock');}
  else click('#feedback button');
 }
 close();move('d',44);click('[data-object="exit"]');assert.match(win.document.querySelector('.result').textContent,/光芒/);
 const saved=JSON.parse(win.localStorage.getItem('arcane-knight-save'));assert.equal(saved.completed.length,4);assert.equal(saved.errors.length,1);assert.equal(saved.hints,1);
 click('[data-review="1"]');click('#back');assert(win.document.querySelector('.result'));click('#again');assert(win.document.querySelector('.scene'));assert.equal(JSON.parse(win.localStorage.getItem('arcane-knight-save')).completed.length,0);
 }finally{globalThis.setInterval=realInterval;globalThis.setTimeout=realTimeout;await win.happyDOM.abort();}
});
