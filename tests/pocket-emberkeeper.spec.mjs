import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Emberkeeper');
  await page.getByRole('button', { name: 'Play Pocket Emberkeeper' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Emberkeeper');
  await expect(page.locator('#clock')).toHaveText('12s');
}

test('keeps the ember alive through dawn with measured puffs', async ({ page }) => {
  test.setTimeout(30_000);
  await start(page);
  await page.getByRole('button', { name: 'BELLOWS', exact: true }).tap();
  await page.waitForTimeout(5000);
  await page.getByRole('button', { name: 'BELLOWS', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!', { timeout: 15_000 });
  await expect(page.locator('#overlay-message')).toContainText('still glowing');
});

test('three smoky blasts smother the fire and restart resets it', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'BELLOWS', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
