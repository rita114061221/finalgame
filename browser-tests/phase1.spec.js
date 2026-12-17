import {topics} from '../js/learning.js';
async function answerQuiz(page){while(await page.locator('.assessment').count()){const question=await page.locator('.assessment h2').innerText();const topic=topics.flat().find(t=>t.includes(question));await page.locator('.choices').getByRole('button',{name:topic[3],exact:true}).click();await page.locator('.assessment .primary').click();}}
import {test,expect} from '@playwright/test';
import {freshProgress} from '../js/progress.js';
import {rooms} from '../js/rooms.js';
import {levels} from '../js/levels.js';
async function seed(page,room,object='box',setup=()=>{}){
 const game=freshProgress();game.level=room;game.positions[room]={...rooms[room].objects.find(o=>o.id===object)};setup(game);
 await page.addInitScript(game=>{if(!localStorage.getItem('arcane-knight-save'))localStorage.setItem('arcane-knight-save',JSON.stringify(game));},game);
 await page.goto('/?debug=1');await page.locator('#continue').click();
}
async function openBox(page){await page.locator('[data-interact]').click();await expect(page.locator('#chest-dialog')).not.toHaveAttribute('data-state','opening');}
async function take(page,id){await page.locator(`[data-item="${id}"]`).click();await expect(page.locator(`[data-item="${id}"]`)).toHaveCount(0);}
test('partial chest ownership persists across closing and reload; no duplicates',async({page},info)=>{
 await seed(page,0);const before=await page.locator('.knight').getAttribute('data-x');await openBox(page);
 await expect(page.locator('[data-item]')).toHaveCount(3);await take(page,'uno');
 await expect(page.locator('#chest-dialog')).toHaveAttribute('data-state','partial');
 await page.locator('#chest-dialog .overlay-close').click();expect(await page.locator('.knight').getAttribute('data-x')).toBe(before);
 await expect(page.locator('[data-owned=uno]')).toHaveCount(1);await expect(page.locator('.object-box')).toHaveAttribute('src',/box-open/);
 await page.reload();await page.locator('#continue').click();await openBox(page);await expect(page.locator('[data-item]')).toHaveCount(2);
 await expect(page.locator('[data-item=uno]')).toHaveCount(0);await take(page,'breadboard');await take(page,'jumper');
 await expect(page.locator('#chest-dialog')).toHaveAttribute('data-state','empty');await page.locator('#chest-dialog .overlay-close').click();await openBox(page);
 await expect(page.locator('[data-item]')).toHaveCount(0);await page.screenshot({path:info.outputPath('empty-chest.png')});
 const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('arcane-knight-save')));expect(save.chests[0].taken).toEqual(['uno','breadboard','jumper']);expect(save.collected).toEqual([0]);
});
test('notebook chapters, page navigation, touch-sized controls and circuit preservation',async({page},info)=>{
 await seed(page,2,'work',game=>{game.notes=[0,1,2];game.collected=[0,1,2];delete game.chests;delete game.story;game.version=2;game.states[2]={placed:true,wires:[['D6','a1'],['c1','BZ.+']]};});
 await page.locator('[data-interact]').click();const original=await page.locator('.board').innerHTML();
 await page.locator('#notebook').click();await page.locator('.book-index summary').click();await expect(page.locator('[data-chapter="3"]')).toBeDisabled();await page.locator('[data-chapter="0"]').click();
 await expect(page.locator('#book-page')).toContainText('第 1 章');await page.locator('#book-next').click();
 await expect(page.locator('#book-page')).toContainText('2 /');
 await page.locator('.book-index summary').click();await page.locator('[data-chapter="2"]').click();await expect(page.locator('.book-spread')).toContainText('主動式');
 await page.screenshot({path:info.outputPath('notebook-circuit.png'),animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const next=await page.locator('#book-next').boundingBox();expect(next.y+next.height).toBeLessThanOrEqual((await page.viewportSize()).height);
 await page.locator('#notebook-dialog .overlay-close').click();expect(await page.locator('.board').innerHTML()).toBe(original);
 await page.locator('#notebook').click();await page.keyboard.press('Escape');await expect(page.locator('#notebook-dialog')).toHaveCount(0);expect(await page.locator('.wire').count()).toBe(2);
});
test('audio unlock, live mix/mute, room fade cleanup and buzzer condition gate',async({page},info)=>{
 await page.goto('/?debug=1');expect(await page.evaluate(()=>Boolean(window.__arcaneAudio.ctx))).toBe(false);
 await page.locator('#start').click();await answerQuiz(page);await page.locator('#closeDialog').click();await expect.poll(()=>page.evaluate(()=>window.__arcaneAudio.ctx.state)).toBe('running');
 await page.locator('#audio-settings-button').click();
 for(const [id,value] of [['master','0.4'],['background','0.3'],['effects','0.2']]){
  await page.locator(`[data-audio="${id}"]`).fill(value);await page.locator(`[data-audio="${id}"]`).dispatchEvent('input');
 }
 expect(await page.evaluate(()=>window.__arcaneAudio.diagnostics().settings)).toMatchObject({master:.4,background:.3,effects:.2});
 await page.locator('#settings-mute').click();await expect.poll(()=>page.evaluate(()=>window.__arcaneAudio.master.gain.value)).toBe(0);
 await page.screenshot({path:info.outputPath('sound-settings.png')});await page.locator('#settings-mute').click();await page.locator('#audio-settings .overlay-close').click();
 // Exercise actual Web Audio nodes through room transitions; generation detects leaked loops.
 for(let room=0;room<4;room++){
  await page.evaluate(room=>{window.__arcaneAudio.setRoom(room,false);},room);
  await page.waitForTimeout(550);await page.evaluate(()=>window.__arcaneAudio.ambience());
  const state=await page.evaluate(()=>window.__arcaneAudio.diagnostics());expect(state.room).toBe(room);expect(state.backgroundGenerations.length).toBeLessThanOrEqual(1);expect(state.activeVoices).toBeLessThanOrEqual(32);
 }
 await page.evaluate(()=>window.__arcaneAudio.setRoom(-1));await page.waitForTimeout(650);expect(await page.evaluate(()=>window.__arcaneAudio.diagnostics().backgroundGenerations)).toEqual([]);
 // Replay an actual Buzzer task through pins. Incorrect supply must never emit the test tone.
 const state=freshProgress();state.level=2;state.collected=[0,1,2];state.notes=[0,1,2];delete state.chests;delete state.story;state.version=2;state.positions[2]={...rooms[2].objects.find(o=>o.id==='work')};
 await page.addInitScript(state=>localStorage.setItem('arcane-knight-save',JSON.stringify(state)),state);await page.reload();await page.locator('#continue').click();await page.locator('[data-interact]').click();await page.locator('#place').click();
 expect(await page.evaluate(()=>window.__arcaneAudio.focus)).toBe('work');
 await page.locator('#test').click();expect(await page.evaluate(()=>window.__arcaneAudio.testCount)).toBe(0);
 await page.locator('#wirelist summary').click();await page.locator('[data-wire="0"]').click();
 for(const wire of levels[2].solution)for(const id of wire)await page.locator(`[data-id="${id}"]`).click();
 await page.locator('#test').click();await expect(page.locator('.buzzer-test-label')).toBeVisible();expect(await page.evaluate(()=>window.__arcaneAudio.testCount)).toBe(1);expect(await page.evaluate(()=>window.__arcaneAudio.restored)).toBe(true);
 await page.locator('#mute').click();await page.locator('#feedback button').click();await expect(page.locator('.exploration')).toHaveAttribute('data-apparatus','true');
});
test('synthesized buzzer produces the intended 880 Hz waveform, with bounded level',async({page})=>{
 await page.goto('/');
 const sample=await page.evaluate(async()=>{
  const {AudioEngine}=await import('./js/audio.js');const audio=new AudioEngine();audio.ctx=new OfflineAudioContext(1,48000,48000);audio.effects=audio.ctx.createGain();audio.effects.connect(audio.ctx.destination);audio.settings.muted=false;
  audio.buzzerTest({ok:true});const data=(await audio.ctx.startRendering()).getChannelData(0);
  let crossings=0,peak=0;for(let i=4800;i<9600;i++){if(data[i-1]<0&&data[i]>=0)crossings++;peak=Math.max(peak,Math.abs(data[i]));}
  document.removeEventListener('visibilitychange',audio.visibility);return{frequency:crossings/.1,peak};
 });
 expect(sample.frequency).toBeGreaterThan(860);expect(sample.frequency).toBeLessThan(900);expect(sample.peak).toBeGreaterThan(.001);expect(sample.peak).toBeLessThan(.1);
});
