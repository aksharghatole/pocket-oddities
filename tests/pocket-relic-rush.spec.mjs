import {test,expect} from '@playwright/test';

test('Pocket Relic Rush banks a safe haul on Android touch screens',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Relic Rush');
 await page.getByRole('button',{name:'Play Pocket Relic Rush'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Relic Rush');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__relicResult=null;window.addEventListener('oddities:game-finish',event=>{window.__relicResult=event.detail},{once:true})});
 const draw=async()=>arena.tap({position:{x:box.width*105/360,y:box.height*400/450}});
 const bank=async()=>arena.tap({position:{x:box.width*255/360,y:box.height*400/450}});
 for(let vault=0;vault<3;vault++){await draw();await draw();await bank();}
 await page.waitForFunction(()=>window.__relicResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__relicResult)).toMatchObject({won:true,score:21});
 expect(errors).toEqual([]);
});
