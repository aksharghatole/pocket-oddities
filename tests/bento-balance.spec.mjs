import {test,expect} from '@playwright/test';

test('Bento Balance packs five exact-weight orders with Android touch',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Bento Balance');
 await page.getByRole('button',{name:'Play Bento Balance'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Bento Balance');
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();expect(box).not.toBeNull();
 const touch=async(x,y)=>canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
 const solutions=[[0,3],[1,3],[1,3],[1,3],[1,3]];
 for(const pair of solutions){
  for(const index of pair){
   const row=Math.floor(index/2),col=index%2;
   await touch((col?188:34)+69,(row?244:144)+41);
  }
  await touch(180,384);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five lunchboxes');
 expect(errors).toEqual([]);
});
