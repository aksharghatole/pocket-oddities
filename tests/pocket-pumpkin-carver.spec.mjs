import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pumpkin Carver');
  await page.getByRole('button', { name: 'Play Pocket Pumpkin Carver' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pumpkin Carver');
  await expect(page.locator('#clock')).toHaveText('60s');
}

async function tap(page, name, count = 1) {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name, exact: true }).tap();
}

test('carves the four stencil features with touch controls', async ({ page }) => {
  await start(page);
  await tap(page, 'EYES');
  await tap(page, 'GRIN');
  await tap(page, 'NOSE');
  await tap(page, 'GRIN');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('carved without a single slip');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three stray cuts ruin the pumpkin and restart resets the stencil', async ({ page }) => {
  await start(page);
  await tap(page, 'NOSE', 3);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await tap(page, 'EYES');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
