import {test,expect} from '@playwright/test';
test('Airlock Attendant responds to touch pressure controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Airlock Attendant');
 await page.getByRole('button',{name:'Play Airlock Attendant'}).click();
 await expect(page.locator('#game-title')).toHaveText('Airlock Attendant');
 await page.getByRole('button',{name:'PRESSURIZE'}).tap();
 await page.getByRole('button',{name:'PRESSURIZE'}).tap();
 await page.getByRole('button',{name:'VENT'}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 expect(errors).toEqual([]);
});