import {test,expect} from '@playwright/test';
import {freshProgress} from '../js/progress.js';
import {rooms} from '../js/rooms.js';

test('revisit the four before/after comparisons and replay the exit film',async({page},info)=>{
 const game=freshProgress('adventure');
 game.escaped=true;game.level=3;game.completed=[0,1,2,3];
 Object.assign(game.story,{records:[0,1,2,3],diagnosed:[0,1,2,3],relay:true});
 await page.addInitScript(g=>localStorage.setItem('arcane-knight-save',JSON.stringify(g)),game);
 await page.goto('/');await page.locator('#continue').click();
 await expect(page.locator('.escape-final canvas')).toBeVisible();
 for(const room of rooms){
   await page.locator('[data-compare="'+room.id+'"]').click();
   await expect(page.locator('#dialog')).toContainText(room.name);
   const range=page.locator('.compare-control input');
   await range.fill('30');await expect(page.locator('.compare-frame')).toHaveCSS('--split','30%');
   await range.fill('50');
   await page.locator('.compare-frame img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
   expect(await page.locator('.compare-frame').evaluate(frame=>frame.clientWidth)).toBeGreaterThan(200);
   if(info.project.name==='desktop')await page.locator('#dialog').screenshot({path:info.outputPath('compare-'+room.id+'.png')});
   await page.locator('#closeDialog').click();
 }
});

test('interrupted adventure restores field observations and hardware interlocks',async({page})=>{
 const game=freshProgress('adventure');
 game.level=3;game.completed=[0,1,2];game.story.relay=true;
 game.story.records=[0,1,2];game.story.stations=[0,1,2,3];game.story.keepsakes=[0,1,2];
 game.story.diagnosed=[0,1,2];game.positions[3]=rooms[3].objects.find(o=>o.id==='station');
 await page.addInitScript(g=>{if(!localStorage.getItem('arcane-knight-save'))localStorage.setItem('arcane-knight-save',JSON.stringify(g));},game);
 await page.goto('/');await page.locator('#continue').click();await expect(page.locator('.test-lamp')).toHaveClass(/lit/);
 await page.locator('.quest-drawer summary').click();await page.locator('#journal').click();
 await expect(page.locator('.journey-log')).toContainText('折斷的巡檢印章');
 await expect(page.locator('.journey-log')).toContainText('巡檢附頁');
 await page.locator('#closeDialog').click();await page.locator('#home').click();
 await page.reload();await page.locator('#continue').click();
 await expect(page.locator('.exploration')).toHaveAttribute('data-passage','false');
 await expect(page.locator('.test-lamp')).toHaveClass(/lit/);
});
