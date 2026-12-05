import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Microfiche Mystery');
 await page.getByRole('button',{name:'Play Pocket Microfiche Mystery'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Microfiche Mystery');
 return errors;
}
async function scan(page,zone){await page.getByRole('button',{name:zone,exact:true}).tap();}
test('inspect five reels and catch the altered frame with touch controls',async({page})=>{
 const errors=await start(page);
 for(const zone of ['SOUTHWEST','NORTHEAST','SOUTHEAST','NORTHWEST','SOUTHWEST']) await scan(page,zone);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('5');
 expect(errors).toEqual([]);
});
test('three wrong frame calls end the shift and restart',async({page})=>{
 await start(page);
 for(const zone of ['NORTHEAST','NORTHWEST','SOUTHEAST']) await scan(page,zone);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
