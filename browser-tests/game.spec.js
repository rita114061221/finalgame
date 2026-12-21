import {answerQuiz} from './answer-quiz.js';
import {test,expect} from '@playwright/test';
import {blocked} from '../js/movement.js';
import {rooms} from '../js/rooms.js';import {levels} from '../js/levels.js';import {findPath} from '../tests/navigation.js';

for(const route of ['classroom','adventure']) test(route+' • explore all four rooms and escape using real browser controls',async({page,context},testInfo)=>{
 test.setTimeout(480000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:4173/')&&r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.clock.install();await page.goto(process.env.GAME_BASE||'/');
 await page.locator('input[name=route][value='+route+']').check();
 await page.getByRole('button',{name:'開始冒險',exact:true}).click();await answerQuiz(page);
 await page.getByRole('button',{name:'繼續冒險'}).click();
 await expect(page.locator('.knight')).toBeVisible();
 const position=()=>page.locator('.knight').evaluate(el=>({x:+el.dataset.x,y:+el.dataset.y}));
 const touch=testInfo.project.name!=='desktop';const cdp=touch?await context.newCDPSession(page):null;
 async function hold(key,milliseconds){
  if(touch){const box=await page.locator(`[data-move="${key}"]`).boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});}
  else await page.keyboard.down(key);
  await page.clock.runFor(milliseconds);
  if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up(key);
 }
 async function go(room,goal){
  const raw=findPath(room,await position(),goal),path=[];
  for(let i=0;i<raw.length;i++){if(i===0||i===raw.length-1||raw[i-1].x!==raw[i+1].x&&raw[i-1].y!==raw[i+1].y)path.push(raw[i]);}
  for(const target of path){for(let attempt=0;attempt<90;attempt++){
    const p=await position(),dx=target.x-p.x,dy=target.y-p.y;
    const distance=Math.hypot(dx,dy);
    if(distance<5 || (attempt>4 && distance<9))break;
    if(attempt===89)throw new Error(`Stuck navigating room ${room.id}: ${JSON.stringify({p,target})}`);
    let horizontal=Math.abs(dx)>Math.abs(dy);
    const step=horizontal?{x:p.x+Math.sign(dx)*3,y:p.y}:{x:p.x,y:p.y+Math.sign(dy)*3};
    if(blocked(step,room))horizontal=!horizontal;
    const delta=horizontal?dx:dy;
    const key=horizontal?(dx>0?'d':'a'):(dy>0?'s':'w');
    await hold(key,Math.max(18,Math.min(500,Math.abs(delta)/155*1000)));
  }}
 }
 async function interact(){if(touch)await page.locator('[data-interact]').tap();else await page.keyboard.press('e');}
 async function close(){await page.getByRole('button',{name:'繼續冒險'}).click();}
 async function pin(id){const button=page.locator(`[data-id="${id}"]`);await button.scrollIntoViewIfNeeded();if(touch)await button.tap();else await button.click();}
 // A real diagonal keyboard or multitouch action must move in both axes.
 const before=await position();
 if(touch){const a=await page.locator('[data-move=w]').boundingBox(),b=await page.locator('[data-move=d]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]});await page.clock.runFor(200);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 else{await page.keyboard.down('w');await page.keyboard.down('d');await page.clock.runFor(200);await page.keyboard.up('w');await page.keyboard.up('d');}
 const after=await position();expect(after.x).toBeGreaterThan(before.x);expect(after.y).toBeLessThan(before.y);
 for(let index=0;index<4;index++){
  const room=rooms[index],get=id=>room.objects.find(o=>o.id===id);
  await expect(page.locator('.exploration')).toHaveAttribute('data-room',String(index));
  await go(room,get('exit'));await interact();await expect(page.locator('#dialog')).toBeVisible();await expect(page.locator('#dialog')).toContainText('尚未解鎖');await close();
  await go(room,get('station'));await interact();await expect(page.locator('#dialog')).toContainText('取得');await close();
  await go(room,get('box'));await interact();await page.clock.runFor(1400);
  await expect(page.locator('#chest-dialog')).not.toHaveAttribute('data-state','opening');
  await page.screenshot({path:testInfo.outputPath('chest-'+index+'.png')});
  while(await page.locator('[data-item]').count()){
   await page.locator('[data-item]').first().click();await page.clock.runFor(550);
  }
  await expect(page.locator('#chest-dialog')).toHaveAttribute('data-state','empty');if(route==='adventure'){await page.locator('.lining').click();await expect(page.locator('.lining')).toBeDisabled();}
  await page.locator('#chest-dialog .overlay-close').click();
  await go(room,get('notes'));await interact();await expect(page.locator('#notebook-dialog')).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('notebook-'+index+'.png'),fullPage:true});
  await page.locator('#notebook-dialog .overlay-close').click();
  if(route==='adventure'){
   await go(room,get('core'));await interact();
   await page.locator('[data-fix="0"]').click();await expect(page.locator('.diagnostic-feedback')).toContainText('證據');
   await page.locator('[data-probe="'+[1,2,1,1][index]+'"]').click();
   await page.locator('[data-fix="'+[0,1,2,1][index]+'"]').click();await close();
  }
  await go(room,get('work'));const saved=await position();
  await page.screenshot({path:testInfo.outputPath(`room-${index}.png`)});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await interact();await answerQuiz(page);await expect(page.locator('#test')).toBeVisible();await page.locator('#back').click();
  const restored=await position();expect(Math.hypot(restored.x-saved.x,restored.y-saved.y)).toBeLessThan(1);
  await interact();if(index>0)await page.locator('#place').click();
  if(index===2){await page.locator('#wirelist summary').click();await page.locator('[data-wire="0"]').click();}
  if(index===1){await page.locator('#test').click();await expect(page.locator('#feedback')).not.toHaveClass(/success/);}
  for(const [a,b]of levels[index].solution){await pin(a);await pin(b);}
  await page.screenshot({path:testInfo.outputPath(`circuit-${index}.png`),fullPage:true});
  const wirePaths=await page.locator('.wire').count();await page.locator('#notebook').click();await page.locator('#notebook-dialog .overlay-close').click();expect(await page.locator('.wire').count()).toBe(wirePaths);
  await page.locator('#test').click();await expect(page.locator('#feedback')).toHaveClass(/success/);
  if(index===3){await expect(page.locator('#unlock')).toBeDisabled();await page.locator('#range').focus();await page.keyboard.press('Home');await page.locator('#unlock').click();}else await page.locator('#feedback button').click();
  await expect(page.locator('.exploration')).toHaveAttribute('data-room',String(index));await expect(page.locator('.result')).toHaveCount(0);
  if(index===0){await go(room,get('core'));await interact();await close();}
  await expect(page.locator('.exploration')).toHaveAttribute('data-apparatus','true');
  await go(room,get('archive'));await interact();await expect(page.locator('#dialog')).toContainText('紀錄 0'+(index+1));await close();
  await expect(page.locator('.exploration')).toHaveAttribute('data-passage','true');
  await page.clock.runFor(1250);await page.screenshot({path:testInfo.outputPath('restored-'+index+'.png')});
  await go(room,get('exit'));await interact();await page.clock.runFor(600);if(index<3)await close();
 }
 await expect(page.locator('.result')).toBeVisible();await page.screenshot({path:testInfo.outputPath('escaped.png'),fullPage:true});
 await page.locator('#post').click();await answerQuiz(page);await page.screenshot({path:testInfo.outputPath('dashboard.png'),fullPage:true});await page.locator('[data-review="1"]').click();await page.locator('#back').click();await expect(page.locator('.result')).toBeVisible();
 await page.locator('#again').click();await answerQuiz(page);await expect(page.locator('.exploration')).toHaveAttribute('data-room','0');expect(errors).toEqual([]);
});

test('room collision, keyboard arrows, stop-on-release and compact HUD',async({page},testInfo)=>{
 await page.clock.install();await page.goto(process.env.GAME_BASE||'/');await page.locator('#start').click();await answerQuiz(page);await page.locator('#closeDialog').click();
 const pos=()=>page.locator('.knight').evaluate(el=>({x:+el.dataset.x,y:+el.dataset.y}));
 const core=rooms[0].objects.find(o=>o.id==='core').bounds;
 await page.keyboard.down('ArrowUp');await page.clock.runFor(2500);await page.keyboard.up('ArrowUp');
 const stopped=await pos();expect(stopped.y).toBeGreaterThanOrEqual(core.y+core.h+11.5);expect(stopped.y).toBeLessThan(core.y+core.h+17);
 await page.clock.runFor(200);expect(await pos()).toEqual(stopped);await expect(page.locator('.knight')).toHaveAttribute('data-motion','idle');
 await page.keyboard.down('ArrowDown');await page.clock.runFor(3000);await page.keyboard.up('ArrowDown');
 expect((await pos()).y).toBeLessThanOrEqual(rooms[0].bounds.y+rooms[0].bounds.h-11.5);
 const mission=await page.locator('#mission').boundingBox(),timer=await page.locator('#timer').boundingBox();
 expect(mission.x+mission.width<=timer.x+1||mission.y+mission.height<=timer.y+1).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:testInfo.outputPath('hud-and-movement.png')});
});
