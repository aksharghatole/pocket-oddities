import {test,expect} from '@playwright/test';
test('Windchime Keeper starts and accepts a touchscreen strike',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Windchime Keeper');
 await page.getByRole('button',{name:'Play Windchime Keeper'}).click();
 await expect(page.locator('#game-title')).toHaveText('Windchime Keeper');
 const canvas=page.locator('canvas').last(),box=await canvas.boundingBox();
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height*.39);
 await expect(page.locator('#game-overlay')).toBeHidden();
 expect(errors).toEqual([]);
});