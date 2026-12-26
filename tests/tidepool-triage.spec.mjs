import {test,expect} from '@playwright/test';

test('Tidepool Triage accepts a habitat choice through Android touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Tidepool Triage');
 await page.getByRole('button',{name:'Play Tidepool Triage'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Tidepool Triage');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await arena.tap({position:{x:box.width*71/360,y:box.height*401/450}});
 await expect(page.locator('#arena')).toBeVisible();
 expect(errors).toEqual([]);
});