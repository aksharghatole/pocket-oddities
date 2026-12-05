import { test, expect } from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Curling');
 await page.getByRole('button',{name:'Play Pocket Curling'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Curling');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('aim and tune three stones with Android touch controls to win the house',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 await press(page,'AIM LEFT');await press(page,'AIM LEFT');await press(page,'THROW STONE');
 await press(page,'AIM RIGHT');await press(page,'WEIGHT +');await press(page,'THROW STONE');
 await press(page,'WEIGHT −');await press(page,'THROW STONE');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('36');expect(errors).toEqual([]);
});
test('poor stones lose and restart begins a fresh sheet',async({page})=>{
 await start(page);for(let i=0;i<3;i++)await press(page,'THROW STONE');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#game-title')).toHaveText('Pocket Curling');await expect(page.locator('#score')).toHaveText('0');
});
