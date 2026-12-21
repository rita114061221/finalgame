import {test,expect} from '@playwright/test';
import {answerQuiz} from './answer-quiz.js';
import {summary} from '../js/learning.js';
import {rooms} from '../js/rooms.js';

test('assigned LED room, persisted assessment and personal report download',async({page},info)=>{
 if(info.project.name==='desktop')await page.setViewportSize({width:Number(process.env.LEARN_WIDTH)||1366,height:Number(process.env.LEARN_HEIGHT)||768});
 const load=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('arcane-knight-save')));
 // Restore the actual session at a fixture's approach point to isolate this test from movement timing.
 async function approach(id){
  const point=rooms[1].objects.find(o=>o.id===id);
  await page.locator('.quest-drawer summary').click();await page.locator('#home').click();
  await page.evaluate(p=>{const s=JSON.parse(localStorage.getItem('arcane-knight-save'));s.positions[1]={x:p.x,y:p.y};localStorage.setItem('arcane-knight-save',JSON.stringify(s));},point);
  await page.locator('#continue').click();await page.locator('[data-interact]').click();
 }
 await page.goto(process.env.LEARNING_BASE||'/');await page.locator('#scope').selectOption('1');await page.locator('#start').click();
 await expect(page.locator('#quiz-notebook')).toHaveCount(0);await expect(page.locator('.assessment small')).toContainText('1 / 2');
 await page.getByRole('button',{name:'我不知道'}).click();await expect(page.locator('.assessment small')).toContainText('2 / 2');
 const before=await load();await page.reload();await page.locator('#continue').click();await answerQuiz(page);expect((await load()).learning.answers[0]).toEqual(before.learning.answers[0]);
 await page.locator('#closeDialog').click();await approach('station');await page.locator('#closeDialog').click();await approach('box');
 while(await page.locator('#chest-dialog').getAttribute('data-state')!=='empty'){const item=page.locator('[data-item]').first();await item.waitFor();const id=await item.getAttribute('data-item');await item.click();await expect(page.locator('[data-item="'+id+'"]')).toHaveCount(0);}
 await page.locator('.overlay-close').last().click();await approach('notes');const layout=await page.locator('.book-spread').evaluate(el=>({visible:[...el.children].filter(p=>p.offsetHeight>0).length,scroll:el.scrollHeight-el.clientHeight}));expect(layout.visible).toBe(info.project.name==='mobile'?1:2);expect(layout.scroll).toBeLessThanOrEqual(1);
 await page.locator('#notebook-dialog .overlay-close').click();await approach('work');
 const prompt=await page.locator('.assessment h2').innerText();await page.locator('#quiz-notebook').click();await page.locator('#notebook-dialog .overlay-close').click();await expect(page.locator('.assessment h2')).toHaveText(prompt);
 await answerQuiz(page,{wrongFirst:true});await page.locator('#place').click();
 const pin=id=>page.locator('[data-id="'+id+'"]').click();await pin('D9');await pin('LED.A');await pin('LED.K');await pin('GND');await page.locator('#test').click();await expect(page.locator('.wire.fault')).toHaveCount(2);await page.locator('#hint').click();await page.locator('#undo').click();await page.locator('#undo').click();
 for(const [a,b] of [['D9','R1'],['R2','LED.A'],['LED.K','GND']]){await pin(a);await pin(b);}
 await page.locator('#test').click();await page.locator('#feedback button').click();await approach('archive');await page.locator('#closeDialog').click();await approach('exit');await page.locator('#post').click();await answerQuiz(page);
 await expect(page.locator('.learning-report')).toContainText('未測量');const downloaded=page.waitForEvent('download');await page.locator('#download').click();expect((await downloaded).suggestedFilename()).toContain(before.learning.id);
 const result=await load();expect(result.completed).toEqual([1]);expect(result.learning.answers.every(a=>a.room===1)).toBe(true);expect(result.learning.events.filter(e=>e.type==='test').map(e=>e.ok)).toEqual([false,true]);
 const report=summary(result.learning);expect(report.scores).toEqual({pre:50,post:100,check:50});expect(report.gain).toBe(50);expect(report.quizRetries).toBe(1);expect(report.first).toBe(0);expect(report.final).toBe(100);expect(report.diagnosis).toBe(null);
 await page.locator('.learning-report details summary').click();await expect(page.locator('.learning-report details')).toContainText('作答：我不知道');await expect(page.locator('.learning-report details')).toContainText(result.learning.answers[0].reason);
 await page.screenshot({path:info.outputPath('assigned-report.png'),fullPage:true});await page.locator('#again').click();const next=await load();expect(next.learning.id).not.toBe(before.learning.id);expect(next.learning.events).toHaveLength(0);
});

test('old prototype links open the formal two-mode game',async({page})=>{
 const missing=[];
 const base=new URL(process.env.LEARNING_BASE||'http://127.0.0.1:4173/');
 page.on('response',r=>{if(r.url().startsWith(base.href)&&r.status()>=400)missing.push(r.url());});
 for(const suffix of ['prototype3d/','prototype3d/index.html','prototype3d']){
  const url=new URL(suffix,base);
  await page.goto(url.href);await expect(page.locator('#start')).toBeVisible();
  await expect(page.locator('[name=route]')).toHaveCount(2);await expect(page).toHaveURL(/index\.html$/);
 }
 expect(missing).toEqual([]);
});
