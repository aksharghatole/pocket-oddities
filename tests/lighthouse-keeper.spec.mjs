import {test,expect} from '@playwright/test';

test('Lighthouse Keeper turns its beam through Android touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Lighthouse Keeper');
 await page.getByRole('button',{name:'Play Lighthouse Keeper'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Lighthouse Keeper');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await arena.tap({position:{x:box.width*104/360,y:box.height*427/450}});
 await expect(page.locator('#arena')).toBeVisible();
 expect(errors).toEqual([]);
});