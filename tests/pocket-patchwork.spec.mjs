import {test,expect} from '@playwright/test';

test('Pocket Patchwork restores five quilts with touch slides',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Patchwork');
 await page.getByRole('button',{name:'Play Pocket Patchwork'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Patchwork');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapCell=index=>arena.tap({position:{x:(97+84*(index%3))*box.width/360,y:(171+84*Math.floor(index/3))*box.height/450}});
 const scrambles=[[7,4,3,0],[5,4,3,6,7],[7,4,1,2,5,8],[5,8,7,4,3,0,1],[7,6,3,4,1,2,5,8]];
 for(const path of scrambles){
   const solution=[...path.slice(0,-1).reverse(),8];
   for(const index of solution)await tapCell(index);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five quilts');
 expect(errors).toEqual([]);
});
