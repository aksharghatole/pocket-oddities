import {test,expect} from '@playwright/test';

test('Pigeon Post routes five sealed parcels with touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pigeon Post');
 await page.getByRole('button',{name:'Play Pigeon Post'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pigeon Post');
 const routes=[1,1,0,2,1];
 for(const route of routes)await page.getByRole('button',{name:'ROUTE '+String.fromCharCode(65+route)}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five parcels reached');
 expect(errors).toEqual([]);
});
