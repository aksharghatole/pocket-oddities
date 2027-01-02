import {test,expect} from '@playwright/test';
test('320px Android touchscreen calibrates all three fountain pen nibs',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Fountain Pen Nibsmith',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
 const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
 // Fine: start 4/+2/1 -> target 2/0/2.
 await tap(0,2);await tap(2,2);await tap(5);await tap(6);
 // Medium: start 2/+1/4 -> target 4/-1/3.
 await tap(1,2);await tap(2,2);await tap(4);await tap(6);
 // Broad: start 4/-1/2 -> target 6/+1/4.
 await tap(1,2);await tap(3,2);await tap(5,2);await tap(6);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
test('Android touch can reset a nib after an incorrect writing test',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Fountain Pen Nibsmith',exact:true}).tap();
 const c=page.locator('#game-controls .control-btn');await c.nth(6).tap();await c.nth(7).tap();
 await expect(page.locator('#game-controls')).toContainText('RESET NIB');
});
