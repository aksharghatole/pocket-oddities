import {test,expect} from '@playwright/test';
test('Harbor Dynamo can be charged through touch winding',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Harbor Dynamo');
 await page.getByRole('button',{name:'Play Harbor Dynamo'}).click();
 await expect(page.locator('#game-title')).toHaveText('Harbor Dynamo');
 const wind=page.getByRole('button',{name:'WIND'});
 for(let i=0;i<20;i++)await wind.tap();
 await expect(page.locator('#game-overlay')).toBeVisible();
 expect(errors).toEqual([]);
});