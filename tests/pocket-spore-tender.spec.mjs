import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Spore Tender');
  await page.getByRole('button', { name: 'Play Pocket Spore Tender' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Spore Tender');
  await expect(page.locator('#clock')).toHaveText('70s');
}

async function tap(page, name, count = 1) {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name, exact: true }).tap();
}

test('balances and picks all four beds with touch controls', async ({ page }) => {
  await start(page);
  await tap(page, 'MIST', 2);
  await tap(page, 'PICK');
  await tap(page, 'FAN', 2);
  await tap(page, 'PICK');
  await tap(page, 'MIST');
  await tap(page, 'PICK');
  await tap(page, 'FAN');
  await tap(page, 'PICK');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four happy caps');
  await expect(page.locator('#score')).toHaveText('80');
});

test('three unbalanced picks spoil the harvest and restart resets the bed', async ({ page }) => {
  await start(page);
  await tap(page, 'PICK', 3);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await tap(page, 'MIST', 2);
  await tap(page, 'PICK');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
