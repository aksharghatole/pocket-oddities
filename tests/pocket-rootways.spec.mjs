import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rootways');
 await page.getByRole('button',{name:'Play Pocket Rootways'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Rootways');
 return errors;
}
async function move(page,direction){await page.getByRole('button',{name:'GROW '+direction,exact:true}).tap();}
test('grow through the soil, collect each drop, and reach the seed',async({page})=>{
 const errors=await start(page);
 for(const direction of ['UP','UP','RIGHT','RIGHT','RIGHT','UP','UP','RIGHT','RIGHT','UP'])await move(page,direction);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('3');
 expect(errors).toEqual([]);
});
test('three blocked growths end the run and restart',async({page})=>{
 await start(page);
 for(const direction of ['DOWN','DOWN','LEFT'])await move(page,direction);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
