import {test,expect} from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Candlewatch');
 await page.getByRole('button',{name:'Play Pocket Candlewatch'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Candlewatch');
}
async function press(page,name){await page.getByRole('button',{name,exact:true}).tap();}
test('match all six incoming gusts with the touch shutters',async({page})=>{
 await start(page);
 for(const side of ['LEFT SHUTTER','RIGHT SHUTTER','RIGHT SHUTTER','LEFT SHUTTER','LEFT SHUTTER','RIGHT SHUTTER']) await press(page,side);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
test('wrong shutters cost mistakes, then a restart restores the watch',async({page})=>{
 await start(page);
 await press(page,'RIGHT SHUTTER');
 await press(page,'RIGHT SHUTTER');
 await press(page,'RIGHT SHUTTER');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#score')).toHaveText('0');
});
