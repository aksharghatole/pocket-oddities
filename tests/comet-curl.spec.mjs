import {test,expect} from '@playwright/test';
test('Comet Curl accepts touch throws',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Comet Curl');
 await page.getByRole('button',{name:'Play Comet Curl'}).click();
 await expect(page.locator('#game-title')).toHaveText('Comet Curl');
 await page.getByRole('button',{name:'THROW'}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 expect(errors).toEqual([]);
});