import {test,expect} from '@playwright/test';

test('Lobby Loop delivers the queue by visiting floors with touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Lobby Loop');
 await page.getByRole('button',{name:'Play Lobby Loop'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Lobby Loop');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapFloor=floor=>arena.tap({position:{x:(52+84*floor)*box.width/360,y:393*box.height/450}});
 for(const floor of [3,0,2,1,2])await tapFloor(floor);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Every passenger');
 expect(errors).toEqual([]);
});
