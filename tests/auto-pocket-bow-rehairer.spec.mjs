import {test,expect} from '@playwright/test';
test('360px Android touchscreen re-hairs all three bows with real taps',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Bow Rehairer',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
  const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
  const shape=async(tension,spread)=>{
    await tap(tension>3?1:0,Math.abs(tension-3));
    await tap(spread>3?3:2,Math.abs(spread-3));
    await tap(4);
  };
  await shape(2,5);await shape(4,2);await shape(5,4);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
test('Android touchscreen restart restores the first bow after a failed draw',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Bow Rehairer',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(6);
  await c.nth(4).tap();await c.nth(4).tap();await c.nth(4).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#overlay-title')).toBeHidden();
  await expect(c).toHaveCount(6);
});
