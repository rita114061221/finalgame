import { roomGeometry } from './room-geometry.js';
import {chapters} from './campaign.js';
import {projection} from './lost-projection.js';
const floorBounds=[
  {x:150,y:210,w:900,h:437},{x:171,y:211,w:861,h:424},
  {x:199,y:212,w:801,h:432},{x:110,y:195,w:980,h:472}
];
export const rooms = roomGeometry.map((room, index) => ({
  ...room, name:chapters[index].name, bounds:floorBounds[index],
  background:'assets/lost-core/'+index+'-base.png',
  objects:[
    ...room.objects.map(o=>{
      if(o.id==='core'||o.id==='exit'){
        const kind=o.id==='core'?'core':'gate';
        return {...o,label:chapters[index][o.id],image:'assets/lost-core/'+index+'-'+kind+'.png'};
      }
      return o;
    }),
    ...['station','archive'].map(id=>({...projection[index][id],id,label:chapters[index][id],image:'assets/lost-core/'+index+'-'+id+'.png'}))
  ],theme: ['energy', 'light', 'alarm', 'sensor'][index],
  description: ['為工坊恢復供電，讓第一道機械門重新運轉。','照明水晶失去光芒。修復 LED 的限流與回流路徑。','黃銅齒輪停止轉動。尋找警報器中的錯誤導線。','最後一道門等待回波訊號。完成測距後親自走向出口。'][index],
  supplies: ['Arduino UNO、Breadboard、Jumper Wire', 'LED、330Ω Resistor', '被動式 Buzzer', 'HC-SR04'][index]
}));
