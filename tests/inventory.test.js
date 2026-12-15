import test from 'node:test';import assert from 'node:assert/strict';
import {freshProgress,migrateProgress} from '../js/progress.js';
import {collectComponent,chestState,chestStatus,chestContents} from '../js/inventory.js';
test('each room chest requires opening and individual, unique pickup',()=>{
 const game=freshProgress();
 for(let room=0;room<4;room++){
  assert.equal(chestStatus(game,room),'closed');assert(!collectComponent(game,room,chestContents[room][0]));
  chestState(game,room).opened=true;assert.equal(chestStatus(game,room),'open');
  assert(!collectComponent(game,room,'invalid'));
  for(const id of chestContents[room]){assert(collectComponent(game,room,id));assert(!collectComponent(game,room,id));}
  assert.equal(chestStatus(game,room),'empty');assert(game.collected.includes(room));
 }
 assert.equal(game.chests.flatMap(c=>c.taken).length,10);
});
test('partial pickup survives save and reload without granting full room bundle',()=>{
 const game=freshProgress();chestState(game,0).opened=true;collectComponent(game,0,'uno');
 const saved=migrateProgress(JSON.parse(JSON.stringify(game)));
 assert.equal(chestStatus(saved,0),'partial');assert.deepEqual(saved.chests[0].taken,['uno']);assert.deepEqual(saved.collected,[]);
 assert(collectComponent(saved,0,'breadboard'));assert(collectComponent(saved,0,'jumper'));assert.deepEqual(saved.collected,[0]);
});
test('v2 bundle inventory migrates once and preserves wires, notes and timer',()=>{
 const old={...freshProgress(),version:2,collected:[0,2],notes:[0,1,2],seconds:500,states:[{wires:[['5V','P2']]},{},{},{}]};delete old.chests;
 const saved=migrateProgress(old);assert.deepEqual(saved.chests[0].taken,chestContents[0]);assert.equal(chestStatus(saved,2),'empty');assert.deepEqual(saved.states,old.states);assert.deepEqual(saved.notes,old.notes);assert.equal(saved.seconds,500);assert.deepEqual(migrateProgress(saved),saved);
});
