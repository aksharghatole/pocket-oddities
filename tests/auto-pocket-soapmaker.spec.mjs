import {test,expect} from '@playwright/test';
test('compact Android touchscreen completes all three soap orders',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Soapmaker',exact:true}).tap();
 const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(4);
 const tap=async(i,n=1)=>{for(let k=0;k<n;k++)await controls.nth(i).tap();};
 const order=async(o,l,t)=>{await tap(0,o);await tap(1,l);await tap(2,t);await tap(3);};
 await order(2,0,0);await order(1,2,2);await order(0,1,1);
 await expect(page.locator('#overlay-message').filter({hasText:/Three clean batches/i})).toBeVisible();
});
test('touch failure path ends after three separated batches and permits restart',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('button',{name:'Play Pocket Soapmaker',exact:true}).tap();
 const pour=page.locator('#game-controls .control-btn').nth(3);
 await pour.tap();await pour.tap();await pour.tap();
 await expect(page.locator('#overlay-message').filter({hasText:/Three batches separated/i})).toBeVisible();
 await page.getByRole('button',{name:/Play again/i}).tap();
 await expect(page.locator('#game-controls .control-btn')).toHaveCount(4);
});
