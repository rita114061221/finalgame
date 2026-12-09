import { blocked } from '../js/movement.js';
export function findPath(room, start, goal) {
  const step=16, origin={x:room.bounds.x+18,y:room.bounds.y+18};
  const point=node=>({x:origin.x+node[0]*step,y:origin.y+node[1]*step});
  const cell=p=>[Math.round((p.x-origin.x)/step),Math.round((p.y-origin.y)/step)];
  const first=cell(start),queue=[first],parents=new Map([[first.join(),null]]);
  const end=cell(goal);let found;
  for(let index=0;index<queue.length;index++) {
    const node=queue[index];if(node[0]===end[0]&&node[1]===end[1]){found=node;break;}
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const next=[node[0]+dx,node[1]+dy],key=next.join();
      if(parents.has(key)||blocked(point(next),room,16))continue;
      parents.set(key,node);queue.push(next);
    }
  }
  if(!found)throw new Error(`No walkable path in ${room.name} to ${JSON.stringify(goal)}`);
  const path=[];for(let n=found;n;n=parents.get(n.join()))path.unshift(point(n));
  return [...path,goal];
}
