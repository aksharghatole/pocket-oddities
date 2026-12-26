import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Starter Watch');
  await page.getByRole('button', { name: 'Play Pocket Starter Watch' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Starter Watch');
}

test('time three fermentation peaks and bake each loaf on touch controls', async ({ page }) => {
  await start(page);
  for (const waits of [3, 4, 3]) {
    for (let i = 0; i < waits; i++) await page.getByRole('button', { name: 'Wait 4h', exact: true }).tap();
    await page.getByRole('button', { name: 'Bake at peak', exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three loaves');
  await expect(page.locator('#score')).toHaveText('300');
});

test('shelf changes and one feed help recover; three bad bakes end and restart', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: 'Wait 4h', exact: true }).tap();
  await page.getByRole('button', { name: 'Feed starter', exact: true }).tap();
  await page.getByRole('button', { name: 'Warm / cool shelf', exact: true }).tap();
  await page.getByRole('button', { name: 'Bake at peak', exact: true }).tap();
  await page.getByRole('button', { name: 'Bake at peak', exact: true }).tap();
  await page.getByRole('button', { name: 'Bake at peak', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three loaves burned');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Starter Watch');
});
