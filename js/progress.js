export function freshProgress() {
  return { version: 2, level: 0, completed: [], collected: [], notes: [], positions: {}, escaped: false,
    states: [{}, {}, {}, {}], tests: [0, 0, 0, 0], first: [false, false, false, false], errors: [], hints: 0, seconds: 0 };
}
export function migrateProgress(saved) {
  if (!saved || !Array.isArray(saved.states) || saved.states.length !== 4 || !Number.isInteger(saved.level) || saved.level < 0 || saved.level > 3) return null;
  const result = { ...freshProgress(), ...saved, version: 2 };
  result.notes ??= []; result.positions ??= {}; result.escaped = saved.escaped === true;
  return result;
}
export const doorUnlocked = (state, room) => state.completed.includes(room);
export function repairRoom(state, room) { if (!state.completed.includes(room)) state.completed.push(room); }
export function enterExit(state) {
  if (!doorUnlocked(state, state.level)) return false;
  if (state.level === 3) state.escaped = true; else state.level++;
  return true;
}
