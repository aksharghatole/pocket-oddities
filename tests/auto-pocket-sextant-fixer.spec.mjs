import {test,expect} from '@playwright/test';
test('320px Android touchscreen solves three sextant fixes',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sextant Fixer');
 await page.getByRole('button',{name:'Play Pocket Sextant Fixer',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
 const move=async(index,count)=>{for(let i=0;i<count;i++)await c.nth(index).tap();};
 // Opening dial is -8′ / 31°28′; target -12′ / 31°32′.
 await move(0,2);await move(3,2);await c.nth(4).tap();
 // Vega starts +12′ / 48°06′; target +8′ / 48°02′.
 await move(0,2);await move(2,2);await c.nth(4).tap();
 // Arcturus starts -6′ / 28°06′; target -10′ / 28°10′.
 await move(0,2);await move(3,2);await c.nth(4).tap();
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
test('Android touch can restart an inaccurate watch',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sextant Fixer');
 await page.getByRole('button',{name:'Play Pocket Sextant Fixer',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await c.nth(4).tap();await c.nth(5).tap();
 await expect(page.locator('#game-controls')).toContainText('RESTART WATCH');
});
