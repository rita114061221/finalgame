import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProgress,migrateProgress,repairRoom,enterExit} from '../js/progress.js';
import {archiveBlock,benchBlock,mark,apparatusOn,passageOpen,suppliesActive} from '../js/campaign.js';
import {rooms} from '../js/rooms.js';

test('v3 migration keeps a partial chest, exact wires, position and already accessible routes',()=>{
 const input={...freshProgress(),version:3,level:2,completed:[0,1],collected:[0,1],notes:[0,1],seconds:42,positions:{2:{x:600,y:609}}};
 delete input.story;
 input.chests[0]={opened:true,taken:['uno','breadboard','jumper']};
 input.chests[1]={opened:true,taken:['led','resistor']};
 input.chests[2]={opened:true,taken:['buzzer']};
 input.states[1].wires=[['D9','R2']];
 const migrated=migrateProgress(structuredClone(input));
 assert.equal(migrated.story.mode,'classroom');assert(suppliesActive(migrated,2));
 assert(passageOpen(migrated,0));assert(passageOpen(migrated,1));
 assert.deepEqual(migrated.chests[2].taken,['buzzer']);assert(!migrated.collected.includes(2));
 assert.deepEqual(migrated.positions,input.positions);assert.deepEqual(migrated.states,input.states);assert.equal(migrated.seconds,42);
 assert.deepEqual(migrateProgress(migrated),migrated);
});

test('four interlocks respond to the upstream equipment and recovered records',()=>{
 const g=freshProgress('adventure');
 assert(!suppliesActive(g,1));repairRoom(g,0);assert(!apparatusOn(g,0));assert(!suppliesActive(g,1));
 g.story.relay=true;assert(suppliesActive(g,1));assert(!enterExit(g));mark(g.story.records,0);assert(enterExit(g));
 repairRoom(g,1);assert(!suppliesActive(g,2));mark(g.story.records,1);assert(suppliesActive(g,2));assert(enterExit(g));
 assert(!suppliesActive(g,3));assert(archiveBlock(g,2));repairRoom(g,2);assert(suppliesActive(g,3));
 mark(g.story.records,2);assert(enterExit(g));assert(!enterExit(g));repairRoom(g,3);assert(!enterExit(g));
 mark(g.story.records,3);assert(enterExit(g));assert(g.escaped);
});

test('adventure requires measured diagnosis; classroom permits direct bench use after exploration',()=>{
 for(const mode of ['adventure','classroom']){
  const g=freshProgress(mode);assert(benchBlock(g,0));mark(g.story.stations,0);g.collected.push(0);g.notes.push(0);
  if(mode==='adventure'){assert(benchBlock(g,0));mark(g.story.keepsakes,0);mark(g.story.diagnosed,0);}
  assert.equal(benchBlock(g,0),'');
 }
 assert.equal(new Set(rooms.map(r=>r.bounds.w*r.bounds.h)).size,4);
});
