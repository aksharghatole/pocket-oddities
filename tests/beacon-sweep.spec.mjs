import {test,expect} from '@playwright/test';

test('Beacon Sweep accepts touch taps and ends after three missed flashes',async({page})=>{
 test.setTimeout(20000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Beacon Sweep');
 await page.getByRole('button',{name:'Play Beacon Sweep'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Beacon Sweep');
 const arena=page.locator('#arena');
 for(let miss=0;miss<3;miss++)await arena.tap({position:{x:8,y:8}});
 await expect(page.locator('#overlay-message')).toContainText('Three flashes missed the channel');
 expect(errors).toEqual([]);
});
