import { test, expect } from '@playwright/test';

async function start(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pothole Patrol');
  await page.getByRole('button', { name: 'Play Pocket Pothole Patrol' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pothole Patrol');
  await expect(page.locator('#clock')).toHaveText('90s');
}

async function tap(page, name, count = 1) {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name, exact: true }).tap();
}

test('repairs all five shaped potholes using touch controls', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);

  await tap(page, 'PAVE IT');
  await tap(page, 'TRIANGLE PATCH');
  await tap(page, 'ROTATE PATCH');
  await tap(page, 'PAVE IT');
  await tap(page, 'SQUARE PATCH');
  await tap(page, 'ROTATE PATCH', 2);
  await tap(page, 'PAVE IT');
  await tap(page, 'DIAMOND PATCH');
  await tap(page, 'ROTATE PATCH', 3);
  await tap(page, 'PAVE IT');
  await tap(page, 'TRIANGLE PATCH');
  await tap(page, 'PAVE IT');

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five clean repairs');
  expect(errors).toEqual([]);
});

test('three mismatched patches end the shift and restart resets the round', async ({ page }) => {
  await start(page);
  await tap(page, 'TRIANGLE PATCH');
  await tap(page, 'PAVE IT', 3);

  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three road cones');
  await page.locator('#restart-btn').tap();

  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('90s');
  await expect(page.locator('#game-title')).toHaveText('Pocket Pothole Patrol');
  await tap(page, 'PAVE IT');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
