import {test,expect} from '@playwright/test';

test('compact Android touchscreen fits all three specimen records',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.locator('#game-search').fill('Pocket Bird Banding Lab');
  await page.getByRole('button',{name:'Play Pocket Bird Banding Lab',exact:true}).tap();
  const press=async(name,count=1)=>{for(let i=0;i<count;i++)await page.getByRole('button',{name,exact:true}).tap();};
  await expect(page.locator('#game-controls .control-btn')).toHaveCount(8);
  await press('WING +');await press('TARSUS -');await press('RING -');await press('FIT RING');
  await press('WING -',2);await press('TARSUS +');await press('RING +');await press('FIT RING');
  await press('WING +',2);await press('TARSUS -',2);await press('RING +');await press('FIT RING');
  await expect(page.locator('#overlay-message')).toContainText('All three fictional specimen records');
  await expect(page.locator('#score')).toHaveText('60');
});

test('compact Android touchscreen can restart after three failed fits',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.locator('#game-search').fill('Pocket Bird Banding Lab');
  await page.getByRole('button',{name:'Play Pocket Bird Banding Lab',exact:true}).tap();
  const press=async(name)=>page.getByRole('button',{name,exact:true}).tap();
  await press('FIT RING');await press('FIT RING');await press('FIT RING');
  await expect(page.locator('#overlay-message')).toContainText('Three sample rings failed inspection');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-controls')).toContainText('WING +');
});
