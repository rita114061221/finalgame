import {topics} from '../js/learning.js';
async function answerQuiz(page){while(await page.locator('.assessment').count()){const question=await page.locator('.assessment h2').innerText();const topic=topics.flat().find(t=>t.includes(question));await page.locator('.choices').getByRole('button',{name:topic[3],exact:true}).click();await page.locator('.assessment .primary').click();}}
import {test,expect} from '@playwright/test';
const entry=new URL('prototype3d/index.html',process.env.PROTOTYPE_BASE||'http://127.0.0.1:4173/').href;
test.setTimeout(180000);
async function status(page){return page.evaluate(()=>prototypeDiagnostics());}
async function look(page,x,y,z){
 const s=await status(page),[px,py,pz]=s.position;
 const yaw=Math.atan2(-(x-px),-(z-pz)),pitch=Math.atan2(y-py,Math.hypot(x-px,z-pz));
 let dx=-(yaw-s.orientation.yaw)/.003,dy=-(pitch-s.orientation.pitch)/.003;
 const width=page.viewportSize().width,height=page.viewportSize().height;
 while(Math.abs(dx)+Math.abs(dy)>1){
  const sx=Math.max(-80,Math.min(80,dx)),sy=Math.max(-80,Math.min(80,dy));
  await page.mouse.move(width*.75,height*.45);await page.mouse.down();await page.mouse.move(width*.75+sx,height*.45+sy,{steps:3});await page.mouse.up();dx-=sx;dy-=sy;
 }
 await page.waitForTimeout(70);
}
async function walk(page,x,z,tolerance=.12){
 for(let i=0;i<24;i++){
  const s=await status(page),distance=Math.hypot(x-s.position[0],z-s.position[2]);if(distance<tolerance)return;
  await look(page,x,1.65,z);await page.keyboard.down('w');await page.waitForTimeout(Math.min(300,distance/2.3*1000));await page.keyboard.up('w');await page.waitForTimeout(100);
 }
 throw Error('Could not reach '+x+','+z+JSON.stringify(await status(page)));
}
async function use(page,id,x,y,z){await look(page,x,y,z);await expect.poll(async()=>(await status(page)).target).toBe(id);await page.locator('#interact').click();await page.waitForTimeout(950);}
test('3D room exploration, pickups, notebook, real circuit, core and exit',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Explicitly cover drag-look fallback. Pointer lock is verified separately.
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=undefined;});
 await page.goto(entry);await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').click();await answerQuiz(page);
 await walk(page,-3,3.2);await use(page,'chest',-3,1,1.5);
 await expect.poll(async()=>(await status(page)).state.opened).toBe(true);
 await page.screenshot({path:info.outputPath('chest.png')});
 await page.waitForTimeout(500);
 for(const [id,x,z] of [['uno',-3.6,1.25],['breadboard',-2.7,1.25],['jumper',-3.6,1.75],['led',-3.05,1.75],['resistor',-2.55,1.75]]){const [px,py]=(await status(page)).items[id];await page.mouse.click(px,py);await expect.poll(async()=>(await status(page)).state.taken.includes(id)).toBe(true);}
 await page.locator('#leave-chest').click();
 expect((await status(page)).state.taken).toHaveLength(5);
 await walk(page,-1.4,3.2);await walk(page,-1.4,-.1);await walk(page,-4.4,-.1);
 await use(page,'notes',-4.4,1.15,-2.69);await expect(page.locator('#notebook-dialog')).toBeVisible();await page.getByRole('button',{name:'關閉研究手冊'}).click();
 await walk(page,1.4,-.1);await walk(page,1.4,-4);await use(page,'record',1.6,1.6,-5.6);await page.locator('#message-close').click();
 await walk(page,1.4,-.1);await walk(page,3,-.1);await use(page,'work',3,1.15,-2);await answerQuiz(page);await expect(page.locator('.workshop')).toBeVisible();
 await page.locator('#zoom').selectOption('.65');
 for(const [a,b] of [['5V','P1'],['GND','N1']]){await page.locator('[data-id="'+a+'"]').click();await page.locator('[data-id="'+b+'"]').click();}
 await page.locator('#notebook').click();await page.getByRole('button',{name:'關閉研究手冊'}).click();expect((await status(page)).state.circuit.wires).toHaveLength(2);
 await page.locator('#test').click();await expect(page.locator('#feedback')).toHaveClass(/success/);await page.getByRole('button',{name:'系統已恢復 · 返回密室'}).click();await page.waitForTimeout(900);
 await walk(page,0,.3);await use(page,'core',0,1.7,-2);await walk(page,1.4,.3);await walk(page,1.4,-3.5);await walk(page,4.7,-3.5);await use(page,'door',4.7,1.65,-5.5);
 await expect(page.locator('#message')).toContainText('能源機房已解除封鎖');expect((await status(page)).state.escaped).toBe(true);expect(errors).toEqual([]);
 await page.locator('#message-close').click();await answerQuiz(page);await page.waitForTimeout(3000);await page.screenshot({path:info.outputPath('restored.png')});
 await info.attach('performance',{body:JSON.stringify(await status(page),null,2),contentType:'application/json'});
 await page.reload();await page.locator('#resume').click();await answerQuiz(page);expect((await status(page)).state.taken).toHaveLength(5);expect((await status(page)).state.circuit.wires).toHaveLength(2);
});

test('pointer lock or real touch controls, pause, mute and quality',async({page},info)=>{
 await page.goto(entry);await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').click();await answerQuiz(page);
 await page.locator('#pause').click();await page.locator('#resume').click();
 if(info.project.name==='desktop'){
  await expect.poll(()=>page.evaluate(()=>!!document.pointerLockElement)).toBe(true);
  await page.mouse.move(200,200);await page.mouse.move(300,230);expect(Math.abs((await status(page)).orientation.yaw)).toBeGreaterThan(.01);
  await page.keyboard.press('Escape');await expect(page.locator('#menu')).toBeVisible();
 }else{
  const session=await page.context().newCDPSession(page),pad=await page.locator('#stick').boundingBox(),look=await page.locator('#look').boundingBox();
  const start={x:pad.x+pad.width/2,y:pad.y+pad.height/2,id:0};
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...start,y:start.y-35}]});await page.waitForTimeout(800);
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});expect((await status(page)).position[2]).toBeLessThan(3.6);
  const point={x:look.x+look.width*.5,y:look.y+look.height*.5,id:1};
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,x:point.x+60}]});await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});expect(Math.abs((await status(page)).orientation.yaw)).toBeGreaterThan(.1);
  await page.waitForTimeout(400);await page.locator('#pause').tap();await expect(page.locator('#menu')).toBeVisible();
 }
 await page.locator('#mute').check();await page.locator('#bob').uncheck();await page.locator('#quality').selectOption('normal');await page.locator('#resume').click();await answerQuiz(page);await page.waitForTimeout(1500);
 expect((await status(page)).position[1]).toBe(1.65);await page.screenshot({path:info.outputPath('device.png')});
});
