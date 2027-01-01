import {test,expect} from '@playwright/test';
test('320px Android touchscreen balances all three bicycle wheels',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Wheel Truer',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
 const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
 // Front: spoke 1 +1, spoke 5 -1.
 await tap(3);await tap(1,4);await tap(2);await tap(4);
 // Rear: spoke 2 +1, spoke 5 -1.
 await tap(1);await tap(3);await tap(1,3);await tap(2);await tap(4);
 // Gravel: spoke 1 -1, spoke 3 +1.
 await tap(0);await tap(2);await tap(1,2);await tap(3);await tap(4);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
test('Android touch can reset a wheel after an incorrect spin test',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Wheel Truer',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await c.nth(4).tap();await c.nth(5).tap();
 await expect(page.locator('#game-controls')).toContainText('RESET WHEEL');
});
