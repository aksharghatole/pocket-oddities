import {test,expect} from '@playwright/test';

test('Runway De-Icer completes all aircraft inspections with Android touch controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Runway De-Icer');
 await page.getByRole('button',{name:'Play Runway De-Icer'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Runway De-Icer');
 await page.getByRole('button',{name:'INSPECT AIRCRAFT'}).tap();
 await page.getByRole('button',{name:'CHANGE FLUID'}).tap();
 await page.getByRole('button',{name:'MIX +25%'}).tap();
 await page.getByRole('button',{name:'SPRAY AREA'}).tap();
 await page.getByRole('button',{name:'INSPECT AIRCRAFT'}).tap();
 await page.getByRole('button',{name:'MIX +25%'}).tap();
 await page.getByRole('button',{name:'MIX +25%'}).tap();
 await page.getByRole('button',{name:'SPRAY AREA'}).tap();
 await page.getByRole('button',{name:'INSPECT AIRCRAFT'}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
 expect(errors).toEqual([]);
});
