import {test,expect} from '@playwright/test';

test('Lantern Lurker crosses three galleries with Android touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Lantern Lurker');
 await page.getByRole('button',{name:'Play Lantern Lurker'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Lantern Lurker');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__lurkerResult=null;window.addEventListener('oddities:game-finish',event=>{window.__lurkerResult=event.detail},{once:true})});
 const centers={left:42,up:98,down:154,right:210,wait:266,decoy:324};
 const move=async(name)=>arena.tap({position:{x:box.width*centers[name]/360,y:box.height*397/450}});
 const routes=[
  ['up','up','right','right','right','right','right','down','down'],
  ['up','up','right','wait','right','right','right','right','down','wait','wait','down'],
  ['up','up','right','wait','right','right','right','right','down','wait','down']
 ];
 for(const route of routes)for(const step of route)await move(step);
 await page.waitForFunction(()=>window.__lurkerResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__lurkerResult)).toMatchObject({won:true,score:30});
 await expect(page.locator('#overlay-message')).toContainText('all three rooms');
 expect(errors).toEqual([]);
});
