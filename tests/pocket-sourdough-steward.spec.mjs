import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Sourdough Steward');
  await page.getByRole('button', { name: 'Play Pocket Sourdough Steward' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Sourdough Steward');
  await expect(page.locator('#clock')).toHaveText('90s');
}

async function tap(page, name, count = 1) {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name, exact: true }).tap();
}

test('balances and ferments all five jars using touch controls', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);

  await tap(page, 'WARM');
  await tap(page, 'FERMENT');
  await tap(page, '2 SCOOPS');
  await tap(page, 'WARM');
  await tap(page, 'FERMENT');
  await tap(page, '1 SCOOP');
  await tap(page, 'COOL');
  await tap(page, 'FERMENT');
  await tap(page, '2 SCOOPS');
  await tap(page, 'WARM');
  await tap(page, 'FERMENT');
  await tap(page, '1 SCOOP');
  await tap(page, 'WARM');
  await tap(page, 'FERMENT');

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five lively starters');
  expect(errors).toEqual([]);
});

test('three wrong rise readings sour the batch and restart restores jar one', async ({ page }) => {
  await start(page);
  await tap(page, 'FERMENT', 3);

  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three starters went sour');
  await page.locator('#restart-btn').tap();

  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('90s');
  await expect(page.locator('#game-title')).toHaveText('Pocket Sourdough Steward');
  await tap(page, 'WARM');
  await tap(page, 'FERMENT');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
