import {test,expect} from '@playwright/test';
test('Night Market Cashier accepts touch coins and exact change',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Night Market Cashier');
 await page.getByRole('button',{name:'Play Night Market Cashier'}).click();
 await expect(page.locator('#game-title')).toHaveText('Night Market Cashier');
 await page.getByRole('button',{name:'₹5'}).tap();
 await page.getByRole('button',{name:'₹2'}).tap();
 await page.getByRole('button',{name:'GIVE'}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 expect(errors).toEqual([]);
});