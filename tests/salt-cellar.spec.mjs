import {test,expect} from '@playwright/test';
test('Salt Cellar accepts touch pours without ending the round',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Salt Cellar');
 await page.getByRole('button',{name:'Play Salt Cellar'}).click();
 await expect(page.locator('#game-title')).toHaveText('Salt Cellar');
 await page.getByRole('button',{name:'POUR'}).tap();
 await page.getByRole('button',{name:'POUR'}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 expect(errors).toEqual([]);
});