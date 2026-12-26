import {test,expect} from '@playwright/test';

test('Paper Plane Post delivers three letters through Android touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Paper Plane Post');
 await page.getByRole('button',{name:'Play Paper Plane Post'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Paper Plane Post');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__planeResult=null;window.addEventListener('oddities:game-finish',event=>{window.__planeResult=event.detail},{once:true})});
 const controls={left:80,hold:180,right:280};
 const tap=async name=>arena.tap({position:{x:box.width*controls[name]/360,y:box.height*398/450}});
 for(const route of [['hold','left','hold','right'],['hold','right','hold','left'],['left','left','right','hold']]){
  for(const move of route)await tap(move);
 }
 await page.waitForFunction(()=>window.__planeResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__planeResult)).toMatchObject({won:true,score:60});
 expect(errors).toEqual([]);
});
