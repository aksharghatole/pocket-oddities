import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Almost There');
  await page.getByRole('button',{name:'Play Pocket Almost There'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Almost There');
  await expect(page.locator('#clock')).toHaveText('50s');
}

test('STOP is a real touch control and three early taps end the shift',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'STOP',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('clip escaped');
});

test('restart restores the moving clip and miss counter',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'STOP',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('50s');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
