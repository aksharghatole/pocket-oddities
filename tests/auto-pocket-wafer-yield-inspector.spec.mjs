import {test,expect} from '@playwright/test';

test('compact Android touchscreen diagnoses three wafer lots',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Wafer Yield Inspector',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  await controls.nth(0).tap();await controls.nth(1).tap();await controls.nth(2).tap();
  await expect(page.getByText(/All three wafer lots diagnosed/i)).toBeVisible();
});
test('compact Android touchscreen can restart a wafer inspection',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Wafer Yield Inspector',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(4);
  await controls.nth(0).tap();await controls.nth(3).tap();await controls.nth(0).tap();
  await expect(page.locator('#score')).toHaveText('20');
});
