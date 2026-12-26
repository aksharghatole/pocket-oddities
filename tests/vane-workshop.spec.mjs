import {test,expect} from '@playwright/test';
test('Vane Workshop accepts touch aiming and confirms a forecast',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Vane Workshop');
 await page.getByRole('button',{name:'Play Vane Workshop'}).click();
 await expect(page.locator('#game-title')).toHaveText('Vane Workshop');
 const canvas=page.locator('canvas').last(),box=await canvas.boundingBox();
 await page.touchscreen.tap(box.x+box.width*.5,box.y+box.height*.39);
 await page.getByRole('button',{name:'CHECK'}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 expect(errors).toEqual([]);
});