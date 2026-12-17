import {chestContents} from './inventory.js';
import {newCampaign,mark,passageOpen} from './campaign.js';
export function freshProgress(mode='classroom') {
  return { version: 4, story:newCampaign(mode), chests: Array.from({length:4},()=>({opened:false,taken:[]})), level: 0, completed: [], collected: [], notes: [], positions: {}, escaped: false,
    states: [{}, {}, {}, {}], tests: [0, 0, 0, 0], first: [false, false, false, false], errors: [], hints: 0, seconds: 0 };
}
export function migrateProgress(saved) {
  if (!saved || !Array.isArray(saved.states) || saved.states.length !== 4 || !Number.isInteger(saved.level) || saved.level < 0 || saved.level > 3) return null;
  const result = { ...freshProgress(), ...saved, version: 4 };
  result.chests=chestContents.map((items,i)=>{
    const old=saved.chests?.[i];
    // Existing saves owned whole room bundles; never take their components away.
    const oldBundle=saved.version<4 && result.collected.includes(i);
    const taken=oldBundle?[...items]:old?items.filter(id=>old.taken?.includes(id)):result.collected.includes(i)?[...items]:[];
    return {opened:Boolean(old?.opened||taken.length),taken};
  });
  result.collected=chestContents.flatMap((items,i)=>items.every(id=>result.chests[i].taken.includes(id))?[i]:[]);
  result.notes ??= []; result.positions ??= {}; result.escaped = saved.escaped === true;
  result.story={...newCampaign(),...saved.story};
  if(!saved.story){
    // A legacy player who reached a later room already opened every previous passage.
    for(let i=0;i<result.level;i++) mark(result.completed,i);
    for(const i of result.completed) {
      mark(result.story.records,i);
      if(i===0) result.story.relay=true;
    }
    for(const i of new Set([...result.completed,...result.collected])) mark(result.story.stations,i);
  }
  return result;
}
export const doorUnlocked = (state, room) => passageOpen(state,room);
export function repairRoom(state, room) { if (!state.completed.includes(room)) state.completed.push(room); }
export function enterExit(state) {
  if (!doorUnlocked(state, state.level)) return false;
  if (state.level === 3 || state.learning?.assigned===state.level) state.escaped = true; else state.level++;
  return true;
}
