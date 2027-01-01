import {test,expect} from '@playwright/test';
test('320px Android touchscreen calibrates all three wind-tunnel runs',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Wind Tunnel Tech',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
 const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
 // Crosswind: 0/100 -> -4/105.
 await tap(0,4);await tap(3,5);await tap(4);
 // Gust front: -1/100 -> +6/95.
 await tap(1,7);await tap(2,5);await tap(4);
 // Headwind: +2/100 -> -2/110.
 await tap(0,4);await tap(3,10);await tap(4);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
test('Android touch can reset a wind-tunnel run after a failed calibration',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Wind Tunnel Tech',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await c.nth(4).tap();await c.nth(5).tap();
 await expect(page.locator('#game-controls')).toContainText('RESET RUN');
});
