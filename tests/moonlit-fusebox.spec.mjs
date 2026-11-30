import {test,expect} from '@playwright/test';

test('Moonlit Fusebox solves all three linked-switch boards by touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Moonlit Fusebox');
 await page.getByRole('button',{name:'Play Moonlit Fusebox'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Moonlit Fusebox');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__fuseResult=null;window.addEventListener('oddities:game-finish',event=>{window.__fuseResult=event.detail},{once:true})});
 const routes=[[0,5,10,15],[1,2,4,7,8,11],[0,2,5,6,9,11,12,14]];
 const tapCell=async(cell)=>arena.tap({position:{
  x:box.width*(78+68*(cell%4))/360,
  y:box.height*(125+68*Math.floor(cell/4))/450
 }});
 for(const route of routes)for(const cell of route)await tapCell(cell);
 await page.waitForFunction(()=>window.__fuseResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__fuseResult)).toMatchObject({won:true,score:90});
 expect(errors).toEqual([]);
});
