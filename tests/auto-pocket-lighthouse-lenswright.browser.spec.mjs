import {test,expect} from '@playwright/test';

test('Lighthouse Lenswright guides all ships with compact Android touch controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Lighthouse Lenswright');
 await page.getByRole('button',{name:'Play Lighthouse Lenswright'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Lighthouse Lenswright');
 await page.getByRole('button',{name:/RIGHT/}).tap();
 await page.getByRole('button',{name:'SIGNAL SHIP'}).tap();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:/RIGHT/}).tap();
 await page.getByRole('button',{name:'SIGNAL SHIP'}).tap();
 for(let i=0;i<7;i++)await page.getByRole('button',{name:/RIGHT/}).tap();
 await page.getByRole('button',{name:'SIGNAL SHIP'}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
 expect(errors).toEqual([]);
});
