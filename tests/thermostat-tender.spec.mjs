import {test,expect} from '@playwright/test';

test('Thermostat Tender responds to touch heat and cool controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Thermostat Tender');
 await page.getByRole('button',{name:'Play Thermostat Tender'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Thermostat Tender');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await arena.tap({position:{x:box.width*104/360,y:box.height*424/450}});
 await arena.tap({position:{x:box.width*256/360,y:box.height*424/450}});
 expect(errors).toEqual([]);
});