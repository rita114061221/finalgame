import test from 'node:test';
import assert from 'node:assert/strict';
import {stepPosition,obstacles} from '../prototype3d/controls.js';
test('3D circle cannot tunnel through walls or furniture and slides along their edges',()=>{
 const position={x:0,z:4};stepPosition(position,100,0);assert(position.x<=5.55);
 for(const [a,b,c,d] of obstacles){const p={x:(a+b)/2,z:d+.5};stepPosition(p,0,-15);assert(p.z>=d+.25);}
 const p={x:0,z:4};stepPosition(p,1,-1);assert(Math.abs(p.x-1)<.001);assert(Math.abs(p.z-3)<.001);
});
