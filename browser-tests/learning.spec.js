import {test,expect} from '@playwright/test';
import {topics} from '../js/learning.js';
import {rooms} from '../js/rooms.js';

test('assigned LED room, persisted assessment and personal report download',async({page},info)=>{
 if(info.project.name==='desktop')await page.setViewportSize({width:Number(process.env.LEARN_WIDTH)||1366,height:Number(process.env.LEARN_HEIGHT)||768});
 const load=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('arcane-knight-save')));
 async function answer(wrong=false){
  while(await page.locator('.assessment').count()){
   const q=await page.locator('.assessment h2').innerText(),topic=topics[1].find(t=>t.includes(q));expect(topic).toBeTruthy();
   await page.locator('.choices').getByRole('button',{name:topic[wrong?4:3],exact:true}).click();wrong=false;await page.locator('.assessment .primary').click();
  }
 }
 // Restore the actual session at a fixture's approach point to isolate this test from movement timing.
 async function approach(id){
  const point=rooms[1].objects.find(o=>o.id===id);
  await page.locator('.quest-drawer summary').click();await page.locator('#home').click();
  await page.evaluate(p=>{const s=JSON.parse(localStorage.getItem('arcane-knight-save'));s.positions[1]={x:p.x,y:p.y};localStorage.setItem('arcane-knight-save',JSON.stringify(s));},point);
  await page.locator('#continue').click();await page.locator('[data-interact]').click();
 }
 await page.goto(process.env.LEARNING_BASE||'/');await page.locator('#scope').selectOption('1');await page.locator('#start').click();
 await page.locator('.choices button').first().click();const before=await load();await page.reload();await page.locator('#continue').click();await answer();expect((await load()).learning.answers[0]).toEqual(before.learning.answers[0]);
 await page.locator('#closeDialog').click();await approach('station');await page.locator('#closeDialog').click();await approach('box');
 while(await page.locator('#chest-dialog').getAttribute('data-state')!=='empty'){const item=page.locator('[data-item]').first();await item.waitFor();const id=await item.getAttribute('data-item');await item.click();await expect(page.locator('[data-item="'+id+'"]')).toHaveCount(0);}
 await page.locator('.overlay-close').last().click();await approach('notes');const layout=await page.locator('.book-spread').evaluate(el=>({visible:[...el.children].filter(p=>p.offsetHeight>0).length,scroll:el.scrollHeight-el.clientHeight}));expect(layout.visible).toBe(info.project.name==='mobile'?1:2);expect(layout.scroll).toBeLessThanOrEqual(1);
 await page.locator('#notebook-dialog .overlay-close').click();await approach('work');await answer(true);await page.locator('#place').click();
 const pin=id=>page.locator('[data-id="'+id+'"]').click();await pin('D9');await pin('LED.A');await pin('LED.K');await pin('GND');await page.locator('#test').click();await expect(page.locator('.wire.fault')).toHaveCount(2);await page.locator('#hint').click();await page.locator('#undo').click();await page.locator('#undo').click();
 for(const [a,b] of [['D9','R1'],['R2','LED.A'],['LED.K','GND']]){await pin(a);await pin(b);}
 await page.locator('#test').click();await page.locator('#feedback button').click();await approach('archive');await page.locator('#closeDialog').click();await approach('exit');await page.locator('#post').click();await answer();
 await expect(page.locator('.learning-report')).toContainText('未測量');const downloaded=page.waitForEvent('download');await page.locator('#download').click();expect((await downloaded).suggestedFilename()).toContain(before.learning.id);
 const result=await load();expect(result.completed).toEqual([1]);expect(result.learning.answers.every(a=>a.room===1)).toBe(true);expect(result.learning.events.filter(e=>e.type==='test').map(e=>e.ok)).toEqual([false,true]);
 await page.screenshot({path:info.outputPath('assigned-report.png'),fullPage:true});await page.locator('#again').click();const next=await load();expect(next.learning.id).not.toBe(before.learning.id);expect(next.learning.events).toHaveLength(0);
});
