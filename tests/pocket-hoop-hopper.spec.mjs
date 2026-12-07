import {test,expect} from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Hoop Hopper');
 await page.getByRole('button',{name:'Play Pocket Hoop Hopper'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Hoop Hopper');
}
test('swish six of eight changing hoops with touchscreen lane controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 for(const move of ['CENTER','LEFT','RIGHT','CENTER','RIGHT','LEFT','CENTER','RIGHT'])await page.getByRole('button',{name:move,exact:true}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Six or more swishes');
 await expect(page.locator('#best')).toHaveText('80');
 expect(errors).toEqual([]);
});
test('three wrong lanes end the drill and restart resets the score',async({page})=>{
 await start(page);
 for(const move of ['LEFT','CENTER','LEFT'])await page.getByRole('button',{name:move,exact:true}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await expect(page.locator('#overlay-message')).toContainText('Three misses');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
