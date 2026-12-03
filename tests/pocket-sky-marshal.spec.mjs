import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sky Marshal');
 await page.getByRole('button',{name:'Play Pocket Sky Marshal'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Sky Marshal');
 return errors;
}
async function choose(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('route all six aircraft through clear altitude lanes by touch',async({page})=>{
 const errors=await start(page);
 for(const lane of ['LOW','MID','LOW','HIGH','HIGH','MID']) await choose(page,lane);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('6');
 expect(errors).toEqual([]);
});
test('three near misses end the shift and restart',async({page})=>{
 await start(page);
 for(const lane of ['MID','LOW','HIGH']) await choose(page,lane);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});