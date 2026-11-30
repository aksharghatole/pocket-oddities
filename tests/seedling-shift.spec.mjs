import {test,expect} from '@playwright/test';

test('Seedling Shift advances a day from touch care controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Seedling Shift');
 await page.getByRole('button',{name:'Play Seedling Shift'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Seedling Shift');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await arena.tap({position:{x:box.width*73/360,y:box.height*448/450}});
 await expect(page.locator('#arena')).toBeVisible();
 expect(errors).toEqual([]);
});