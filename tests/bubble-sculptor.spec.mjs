import {test,expect} from '@playwright/test';

test('Bubble Sculptor catches all five target sizes with touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Bubble Sculptor');
 await page.getByRole('button',{name:'Play Bubble Sculptor'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Bubble Sculptor');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapAt=(x,y)=>page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
 const turns=[4,-4,5,4,2];
 for(const amount of turns){
   for(let i=0;i<Math.abs(amount);i++)await tapAt(amount>0?283:77,382);
   await tapAt(180,382);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five perfect bubbles');
 expect(errors).toEqual([]);
});
