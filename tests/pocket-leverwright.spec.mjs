import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Leverwright');
  await page.getByRole('button',{name:'Play Pocket Leverwright'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Leverwright');
  await expect(page.locator('#clock')).toHaveText('60s');
}

test('balance four cargo pairs using the correct fulcrum notch',async({page})=>{
  await start(page);
  for(let notch=1;notch<=4;notch++){
    await page.getByRole('button',{name:'NOTCH '+notch,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All four cargo pairs balanced');
  await expect(page.locator('#score')).toHaveText('80');
});

test('three wrong fulcrum placements end the shift and restart',async({page})=>{
  await start(page);
  await page.getByRole('button',{name:'NOTCH 5',exact:true}).tap();
  await page.getByRole('button',{name:'NOTCH 4',exact:true}).tap();
  await page.getByRole('button',{name:'NOTCH 3',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('ran out of patience');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('60s');
});
