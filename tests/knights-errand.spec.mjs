import {test,expect} from '@playwright/test';

test("Knight's Errand delivers all three parcels with Android touch",async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill("Knight's Errand");
 await page.getByRole('button',{name:"Play Knight's Errand"}).tap();
 await expect(page.locator('#game-title')).toHaveText("Knight's Errand");
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__knightResult=null;window.addEventListener('oddities:game-finish',event=>{window.__knightResult=event.detail},{once:true})});
 const hop=async(col,row)=>arena.tap({position:{x:box.width*(67.5+45*col)/360,y:box.height*(108.5+45*row)/450}});
 const routes=[[[2,1],[3,3]],[[2,4],[4,3],[3,1]],[[3,4],[1,3],[2,1]]];
 for(const route of routes)for(const [col,row] of route)await hop(col,row);
 await page.waitForFunction(()=>window.__knightResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__knightResult)).toMatchObject({won:true,score:30});
 expect(errors).toEqual([]);
});
