import {chapters} from './campaign.js';
// Saveable ownership is separate from the chest animation and inventory renderer.
export const components = {
 uno:{name:'Arduino UNO',info:'控制電路的微控制器板，提供 5V、GND 與數位訊號。'},
 breadboard:{name:'Breadboard',info:'免焊接試驗板；同組接線孔內部相通。'},
 jumper:{name:'Jumper Wire',info:'用來連接兩個接腳，建立導電路徑。'},
 led:{name:'LED',info:'有方向性的發光二極體；長腳為陽極，短腳為陰極。'},
 resistor:{name:'330Ω Resistor',info:'串聯限流電阻，限制流經 LED 的電流。'},
 buzzer:{name:'被動式 Piezo Buzzer',info:'由 Arduino D6 的 tone() 交變訊號驅動。'},
 sonar:{name:'HC-SR04',info:'發射超音波，再以回波時間計算距離。'}
};
const wireNames=['照明跳線','警報訊號線','測距跳線組'];
wireNames.forEach((name,i)=>{components['lead'+i]={name,info:'Jumper Wire · '+name+'，連接本房的電源、訊號或回流接腳。'};});
export const chestContents=[['uno','breadboard','jumper'],['led','resistor','lead0'],['buzzer','lead1'],['sonar','lead2']];
export const componentImage=id=>`assets/interactions/${id.startsWith('lead')?'jumper':id}.png`;
export function chestState(game,room){return game.chests[room]??={opened:false,taken:[]};}
export function collectComponent(game,room,id){
 const chest=chestState(game,room);
 if(!chest.opened||!chestContents[room].includes(id)||chest.taken.includes(id))return false;
 chest.taken.push(id);
 if(chestContents[room].every(item=>chest.taken.includes(item))&&!game.collected.includes(room))game.collected.push(room);
 return true;
}
export function chestStatus(game,room){const c=chestState(game,room);return !c.opened?'closed':c.taken.length===chestContents[room].length?'empty':c.taken.length?'partial':'open';}
export function inventoryMarkup(game){
 const owned=game.chests.flatMap(chest=>chest.taken);
 const tools=game.story.stations.map(i=>chapters[i].tool).concat(game.story.keepsakes.map(i=>chapters[i].keepsake));
 return `<strong>工具袋</strong>${game.notes.length?'<button id="inventory-notebook" class="book-shortcut" aria-label="開啟研究手冊">研究手冊</button>':''}<div class="inventory-items">${owned.map(id=>`<span class="inventory-item" data-owned="${id}" title="${components[id].info}"><img src="${componentImage(id)}" alt=""><span>${components[id].name}</span></span>`).join('')||'<span>探索收納箱，逐一拾取元件</span>'}${tools.map(name=>`<span class="journey-item">${name}</span>`).join('')}</div><small>已修復 ${game.completed.length}/4</small>`;
}
