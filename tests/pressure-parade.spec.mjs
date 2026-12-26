import {test,expect} from '@playwright/test';

test('Pressure Parade reads touch holds and counts mistimed releases',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pressure Parade');
 await page.getByRole('button',{name:'Play Pressure Parade'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pressure Parade');
 const arena=page.locator('#arena');
 for(let i=0;i<3;i++)await arena.tap({position:{x:12,y:12}});
 await expect(page.locator('#overlay-message')).toContainText('Three geysers fizzled');
 expect(errors).toEqual([]);
});
