import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lost Sock Bureau');
  await page.getByRole('button',{name:'Play Pocket Lost Sock Bureau'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Lost Sock Bureau');
  await expect(page.locator('#clock')).toHaveText('75s');
}

test('reunite four exact sock twins with Android touch controls',async({page})=>{
  await start(page);
  for(const choice of [2,1,3,2]) await page.getByRole('button',{name:'SOCK '+choice,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All four pairs reunited');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three mismatches end the shift and a correct twin works after restart',async({page})=>{
  await start(page);
  for(const choice of [1,3,1]) await page.getByRole('button',{name:'SOCK '+choice,exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('dryer swallowed');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('75s');
  await page.getByRole('button',{name:'SOCK 2',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('25');
});
