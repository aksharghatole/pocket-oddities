import {test,expect} from '@playwright/test';

test('Thimble Theatre follows all four cup shuffles with Android touch',async({page})=>{
 test.setTimeout(30000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Thimble Theatre');
 await page.getByRole('button',{name:'Play Thimble Theatre'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Thimble Theatre');
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__thimbleResult=null;window.addEventListener('oddities:game-finish',event=>{window.__thimbleResult=event.detail},{once:true})});
 const plans=[
  {ball:0,swaps:[[0,1],[1,2],[0,1]]},
  {ball:2,swaps:[[2,1],[0,2],[0,1]]},
  {ball:1,swaps:[[0,1],[1,2],[0,2]]},
  {ball:0,swaps:[[1,2],[0,1],[0,2]]}
 ];
 for(let round=0;round<plans.length;round++){
  await page.waitForTimeout(2600);
  const order=[0,1,2];
  for(const [a,b] of plans[round].swaps)[order[a],order[b]]=[order[b],order[a]];
  const slot=order.indexOf(plans[round].ball);
  const x=[70,180,290][slot];
  await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*320/450);
  if(round<3)await expect(page.locator('#score')).toHaveText(String((round+1)*10),{timeout:3000});
 }
 await page.waitForFunction(()=>window.__thimbleResult?.won===true,null,{timeout:2500});
 expect(await page.evaluate(()=>window.__thimbleResult)).toMatchObject({won:true,score:40});
 expect(errors).toEqual([]);
});