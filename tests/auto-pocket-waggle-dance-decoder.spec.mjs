import {test,expect} from '@playwright/test';
test('compact Android touchscreen decodes all three waggle dances',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Waggle Dance Decoder');
 await page.getByRole('button',{name:'Play Pocket Waggle Dance Decoder',exact:true}).tap();
 const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(4);
 const tap=async(index,n=1)=>{for(let i=0;i<n;i++)await controls.nth(index).tap();};
 await tap(1,3);await tap(3);
 await tap(1,2);await tap(2,2);await tap(3);
 await tap(2);await tap(3);
 await expect(page.locator('#overlay-message')).toContainText('All three flower patches found');
 await expect(page.locator('#score')).toHaveText('60');
});
test('three incorrect patches end the shift and restart resets the hive',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.locator('#game-search').fill('Pocket Waggle Dance Decoder');
 await page.getByRole('button',{name:'Play Pocket Waggle Dance Decoder',exact:true}).tap();
 const send=page.getByRole('button',{name:'SEND BEE',exact:true});
 await send.tap();await send.tap();await send.tap();
 await expect(page.locator('#overlay-message')).toContainText('Three scout bees returned');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-controls')).toContainText('SEND BEE');
 await expect(page.locator('#score')).toHaveText('0');
});
