import test from 'node:test';
import assert from 'node:assert/strict';
import {newLearning,questions,summary} from '../js/learning.js';
import {inspectWiring} from '../js/wiring-feedback.js';
import {freshProgress,repairRoom,enterExit} from '../js/progress.js';

test('assigned LED session excludes other rooms and counts attempts from actual events',()=>{
 const game=freshProgress();game.level=1;const run=game.learning=newLearning('classroom',1);
 for(const stage of ['pre','post']){const qs=questions(run,stage,1);assert.equal(qs.length,3);assert(qs.every(q=>q.room===1));}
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
