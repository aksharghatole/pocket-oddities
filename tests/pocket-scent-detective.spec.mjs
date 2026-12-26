import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Scent Detective');
  await page.getByRole('button',{name:'Play Pocket Scent Detective'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Scent Detective');
  await expect(page.locator('#clock')).toHaveText('60s');
}

test('identify four scent notes using touch controls',async({page})=>{
  await start(page);
  for(const note of [2,1,3,2]) await page.getByRole('button',{name:'NOTE '+note,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All four jars found');
  await expect(page.locator('#score')).toHaveText('80');
});

test('three wrong scent guesses end the shift and restart',async({page})=>{
  await start(page);
  for(const note of [1,3,1]) await page.getByRole('button',{name:'NOTE '+note,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('shop bell rang');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('60s');
  await page.getByRole('button',{name:'NOTE 2',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
});
