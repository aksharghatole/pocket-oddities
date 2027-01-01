import {test,expect} from '@playwright/test';

test('compact Android touchscreen sorts all 12 crocus parts',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Saffron Sorter',exact:true}).tap();
  const trays=page.locator('#game-controls .control-btn');await expect(trays).toHaveCount(3);
  const route=[0,1,2,0,2,1,0,1,2,2,0,1];
  for(const tray of route)await trays.nth(tray).tap();
  await expect(page.getByText(/Twelve crocus parts sorted/i)).toBeVisible();
  await expect(page.locator('#score')).toHaveText('60');
});
test('three wrong tray taps spoil the batch and restart cleanly',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Saffron Sorter',exact:true}).tap();
  const trays=page.locator('#game-controls .control-btn');
  await trays.nth(1).tap();await trays.nth(2).tap();await trays.nth(0).tap();
  await expect(page.getByText(/Three crocus parts were spoiled/i)).toBeVisible();
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(trays).toHaveCount(3);
});
