import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Venus Flytrap');
  await page.getByRole('button', { name: 'Play Pocket Venus Flytrap' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Venus Flytrap');
  await expect(page.locator('#clock')).toHaveText('50s');
}

async function tap(page, name, count = 1) {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name, exact: true }).tap();
}

test('catches five flies while waiting for harmless visitors', async ({ page }) => {
  await start(page);
  await tap(page, 'SNAP');
  await tap(page, 'WAIT');
  await tap(page, 'SNAP');
  await tap(page, 'WAIT');
  await tap(page, 'SNAP');
  await tap(page, 'WAIT');
  await tap(page, 'SNAP', 2);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five flies caught');
  await expect(page.locator('#score')).toHaveText('105');
});

test('three wrong reactions end the garden round and restart', async ({ page }) => {
  await start(page);
  await tap(page, 'SNAP');
  await tap(page, 'SNAP');
  await tap(page, 'WAIT');
  await tap(page, 'SNAP');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await tap(page, 'SNAP');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
