import {test,expect} from '@playwright/test';
test('Android compact player prints all three orders by touch',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Type Foundry',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
  await c.nth(3).tap();await c.nth(6).tap();
  await c.nth(1).tap();await c.nth(1).tap();await c.nth(2).tap();await c.nth(4).tap();await c.nth(6).tap();
  await c.nth(0).tap();await c.nth(0).tap();await c.nth(3).tap();await c.nth(3).tap();await c.nth(5).tap();await c.nth(6).tap();
  await expect(page.getByText(/Three clean impressions/i)).toBeVisible();
});
test('Android compact player can restart a spoiled print shift',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Type Foundry',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn);await c.nth(6).tap();await c.nth(7).tap();
  await expect(page.locator('#score')).toHaveText('0');
});
