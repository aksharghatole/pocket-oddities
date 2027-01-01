import {test,expect} from '@playwright/test';
test('360px Android touchscreen tans all three leather recipes with real taps',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Leather Tanner',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
  const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
  const tan=async(ph,temp,tannin)=>{
    await tap(ph>40?1:0,Math.abs(ph-40)/5);
    await tap(temp>25?3:2,Math.abs(temp-25));
    await tap(tannin>5?5:4,Math.abs(tannin-5));
    await tap(6);
  };
  await tan(40,24,6);await tan(35,28,4);await tan(45,22,8);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
test('compact Android touchscreen handles spoiled hides and restart',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Leather Tanner',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
  await c.nth(6).tap();await c.nth(6).tap();await c.nth(6).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.getByRole('button',{name:/Play again/}).tap();
  await expect(page.locator('#overlay-title')).toBeHidden();await expect(c).toHaveCount(8);
});