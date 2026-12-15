import test from 'node:test';import assert from 'node:assert/strict';
import { direction, move, blocked } from '../js/movement.js';
import { freshProgress, migrateProgress, repairRoom, enterExit, doorUnlocked } from '../js/progress.js';
import { rooms } from '../js/rooms.js';import { canInteract } from '../js/interactions.js';import {findPath} from './navigation.js';
test('all keyboard directions and diagonal speed normalization',()=>{
 for(const keys of [['w'],['a'],['s'],['d'],['ArrowUp'],['ArrowDown'],['ArrowLeft'],['ArrowRight'],['w','d'],['s','a']])assert(Math.abs(Math.hypot(...Object.values(direction(new Set(keys))))-1)<1e-9);
 assert.deepEqual(direction(new Set(['w','s','a','d'])),{x:0,y:0});
 const r={bounds:{x:0,y:0,w:1000,h:1000},objects:[]},p={x:500,y:500};
 const a=move(p,direction(new Set(['d'])),.1,r),b=move(p,direction(new Set(['w','d'])),.1,r);
 assert(Math.abs(Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))<1e-8);
});
test('walls, tables and large equipment block movement without tunneling',()=>{
 for(const room of rooms){assert(!blocked(room.spawn,room));
  for(const object of room.objects){const r=object.bounds;assert(blocked({x:r.x+r.w/2,y:r.y+r.h/2},room));}
  let p={...room.spawn};for(let i=0;i<200;i++)p=move(p,{x:0,y:1},.1,room);assert(p.y<=room.bounds.y+room.bounds.h-12);
 }
});
test('each room has a distinct background/layout and reachable equipment',()=>{
 assert.equal(new Set(rooms.map(r=>r.background)).size,4);assert.equal(new Set(rooms.map(r=>JSON.stringify(r.objects.map(o=>[o.x,o.y])))).size,4);
 for(const room of rooms)for(const id of ['notes','box','work','core','exit','station','archive']){const object=room.objects.find(o=>o.id===id);assert(object);assert(!blocked(object,room));assert(findPath(room,room.spawn,object).length);assert(canInteract(object,object));assert(!canInteract(object,room.spawn));}
});
test('repair unlocks only current door, never auto advances; fourth exit requires entry',()=>{
 const state=freshProgress();for(let i=0;i<4;i++){assert.equal(state.level,i);assert(!enterExit(state));repairRoom(state,i);assert(!enterExit(state));state.story.relay=true;state.story.records.push(i);assert(doorUnlocked(state,i));assert.equal(state.level,i);assert(!state.escaped);assert(enterExit(state));}assert(state.escaped);
});
test('old saves migrate without losing circuits, inventory or elapsed time',()=>{
 const old={...freshProgress(),version:1,level:2,completed:[0,1],collected:[1],seconds:234};delete old.positions;delete old.notes;
 const migrated=migrateProgress(old);assert.deepEqual(migrated.completed,[0,1]);assert.equal(migrated.seconds,234);assert.deepEqual(migrated.positions,{});assert(!migrated.escaped);
});
