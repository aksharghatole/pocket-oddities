import {test,expect} from '@playwright/test';

test('Fountain Tuner balances each basin using touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Fountain Tuner');
 await page.getByRole('button',{name:'Play Fountain Tuner'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Fountain Tuner');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapAt=(x,y)=>page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/450);
 const solutions=[[2,2,2,2],[3,3,2,2],[2,2,2,1],[3,2,2,2],[2,2,1,1]];
 for(const row of solutions){
   for(let jet=0;jet<4;jet++)for(let n=0;n<row[jet];n++)await tapAt([62,141,219,298][jet],230);
   await tapAt(180,390);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('five basins');
 expect(errors).toEqual([]);
});
