import {test,expect} from '@playwright/test';
async function start(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Paper Boat Regatta');
 await page.getByRole('button',{name:'Play Pocket Paper Boat Regatta'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Paper Boat Regatta');
 return errors;
}
async function launch(page,lane){await page.getByRole('button',{name:'START '+lane,exact:true}).tap();}
test('steer through all six gates using touch controls',async({page})=>{
 const errors=await start(page);
 for(const lane of ['LEFT','CENTER','RIGHT','CENTER','CENTER','CENTER'])await launch(page,lane);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#best')).toHaveText('6');
 expect(errors).toEqual([]);
});
test('three collisions end the regatta and restart',async({page})=>{
 await start(page);
 for(const lane of ['RIGHT','CENTER','RIGHT'])await launch(page,lane);
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
