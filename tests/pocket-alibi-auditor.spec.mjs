import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Alibi Auditor');
  await page.getByRole('button',{name:'Play Pocket Alibi Auditor'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Alibi Auditor');
  await expect(page.locator('#clock')).toHaveText('75s');
}

test('solve four linked-claim cases with touch controls',async({page})=>{
  await start(page);
  for(const name of ['MIRA','PIP','SOL','MIRA']) {
    await page.getByRole('button',{name,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four cases solved');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three false accusations end the shift and restart cleanly',async({page})=>{
  await start(page);
  for(const name of ['PIP','SOL','PIP']) {
    await page.getByRole('button',{name,exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('archive sealed');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('75s');
  await page.getByRole('button',{name:'MIRA',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('25');
});
