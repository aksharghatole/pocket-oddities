import {test,expect} from '@playwright/test';

test('Lily Pad Loadout pushes every pad home with Android touch controls',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Lily Pad Loadout');
 await page.getByRole('button',{name:'Play Lily Pad Loadout'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Lily Pad Loadout');
 const arena=page.locator('#arena');
 await arena.scrollIntoViewIfNeeded();
 const box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{
  window.__lilyResult=null;
  window.addEventListener('oddities:game-finish',event=>{window.__lilyResult=event.detail},{once:true});
 });
 const centers={left:78,up:146,down:214,right:282};
 const press=async direction=>arena.tap({position:{x:box.width*centers[direction]/360,y:box.height*390/450}});
 const repeat=async(direction,count)=>{for(let i=0;i<count;i++)await press(direction);};
 await repeat('right',3);
 for(const direction of ['right','right','right','down','left','left','down','right','right'])await press(direction);
 for(const direction of ['up','right','right','right','down','down','left','up','left','left','down','right','right','right','down','left','left','left','down','right','right','right'])await press(direction);
 await page.waitForFunction(()=>window.__lilyResult?.won===true,null,{timeout:10000});
 expect(await page.evaluate(()=>window.__lilyResult)).toMatchObject({won:true,score:60});
 expect(errors).toEqual([]);
});
