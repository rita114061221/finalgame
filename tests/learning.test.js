import test from 'node:test';
import assert from 'node:assert/strict';
import {newLearning,questions,summary} from '../js/learning.js';
import {inspectWiring} from '../js/wiring-feedback.js';
import {freshProgress,repairRoom,enterExit} from '../js/progress.js';

test('assigned LED session excludes other rooms and counts attempts from actual events',()=>{
 const game=freshProgress();game.level=1;const run=game.learning=newLearning('classroom',1);
 for(const stage of ['pre','post']){const qs=questions(run,stage,1);assert.equal(qs.length,2);assert(qs.every(q=>q.room===1));}
 assert.equal(summary(run).first,null);
 run.events.push({type:'bench',room:1},{type:'test',room:1,ok:false},{type:'hint',room:1,stage:1},{type:'test',room:1,ok:true},{type:'complete',room:1});
 const s=summary(run);assert.equal(s.first,0);assert.equal(s.final,100);assert.equal(s.rooms[1].accuracy,50);assert.equal(s.diagnosis,null);assert.equal(s.retries,1);assert(!s.achievements.includes('全能騎士'));
 repairRoom(game,1);game.story.records=[1];assert(enterExit(game));assert(game.escaped);assert.deepEqual(game.completed,[1]);
 assert.notEqual(run.id,newLearning('classroom',1).id);
});
test('visual diagnosis traces an actual bridge across equivalent breadboard holes',()=>{
 const wires=[['R1','a3'],['e3','f3'],['j3','R2'],['D9','a9']];
 const result=inspectWiring(1,wires,true);assert.deepEqual(result.indices,[0,1,2]);assert(!result.indices.includes(3));
});

test('paired eight-question knowledge tests and mode-specific checkpoints',()=>{
 const expectedAnswers=[1,1,0,0,1,0,0,1];
 for(const mode of ['adventure','classroom']){
  const run=newLearning(mode),pre=questions(run,'pre',0),post=questions(run,'post',0);
  assert.deepEqual(pre.map(q=>q.options.indexOf(q.correct)),expectedAnswers);
  assert.deepEqual(pre.map(q=>q.id),post.map(q=>q.id));
  pre.forEach((q,i)=>{assert.notEqual(q.prompt,post[i].prompt);assert.equal(post[i].options.length,2);});
  for(let room=0;room<4;room++){
   const checks=questions(run,'check',room);
   assert.equal(checks.length,mode==='classroom'?2:3);
   for(const q of checks){assert.equal(new Set(q.options).size,4);assert(q.options.includes(q.correct));assert(!pre.some(p=>p.prompt===q.prompt));}
   if(room===2&&mode==='classroom')assert.deepEqual(checks.map(q=>q.id),['buzzer-ground','buzzer-rhythm']);
  }
 }
 const previous=newLearning('classroom',1);delete previous.assessmentVersion;
 assert.equal(questions(previous,'pre',1).length,3);
});
