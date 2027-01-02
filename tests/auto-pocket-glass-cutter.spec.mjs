import {test,expect} from '@playwright/test';
test('360px Android touchscreen cuts all three glass orders with real taps',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Glass Cutter',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
  const tap=async(i,n=1)=>{for(let j=0;j<n;j++)await c.nth(i).tap();};
  const cut=async(w,h,p)=>{await tap(w>16?1:0,Math.abs(w-16));await tap(h>20?3:2,Math.abs(h-20));await tap(p>3?5:4,Math.abs(p-3));await tap(6);};
  await cut(18,24,2);await cut(12,16,4);await cut(22,14,3);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');await expect(page.locator('#score')).toHaveText('60');
});
test('compact Android touchscreen shows failure and restarts cleanly',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Glass Cutter',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
  await c.nth(6).tap();await c.nth(6).tap();await c.nth(6).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.getByRole('button',{name:/Play again/}).tap();await expect(page.locator('#overlay-title')).toBeHidden();await expect(c).toHaveCount(8);
});
