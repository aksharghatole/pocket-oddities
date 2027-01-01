import {test,expect} from '@playwright/test';
test('320px Android touchscreen safely moves all three boats',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Canal Lockmaster',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
 const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
 await tap(2);await tap(4);await tap(0,4);await tap(3);await tap(4);
 await tap(3);await tap(4);await tap(1,4);await tap(2);await tap(4);
 await tap(2);await tap(4);await tap(0,4);await tap(3);await tap(4);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
test('Android touch restarts after three unsafe operations',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Canal Lockmaster',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await c.nth(4).tap();await c.nth(4).tap();await c.nth(4).tap();
 await expect(page.locator('#overlay-title')).toHaveText('Game Over');
 await page.getByRole('button',{name:/restart/i}).tap();
 await expect(page.locator('#game-controls')).toContainText('OPEN LOWER GATE');
});
