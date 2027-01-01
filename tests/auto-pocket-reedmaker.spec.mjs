import {test,expect} from '@playwright/test';
test('360px Android touchscreen shapes all three reeds with real taps',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Reedmaker',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
  const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
  const shape=async(tip,heart)=>{
    await tap(tip>3?1:0,Math.abs(tip-3));
    await tap(heart>3?3:2,Math.abs(heart-3));
    await tap(4);
  };
  await shape(2,4);await shape(3,3);await shape(4,2);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
