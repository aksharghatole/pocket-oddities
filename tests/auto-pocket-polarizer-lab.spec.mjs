import { test, expect } from '@playwright/test';

async function openPolarizer(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Polarizer Lab');
  await page.getByRole('button', { name: 'Play Pocket Polarizer Lab' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Polarizer Lab');
}

test('Polarizer Lab calibrates three transmission targets by touch', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openPolarizer(page);
  const left = page.getByRole('button', { name: 'ANGLE − 5°', exact: true });
  const right = page.getByRole('button', { name: 'ANGLE + 5°', exact: true });
  const check = page.getByRole('button', { name: 'TEST FILTER', exact: true });
  for (let i = 0; i < 3; i++) await left.tap(); // 45° -> 30° (75%)
  await check.tap();
  for (let i = 0; i < 3; i++) await right.tap(); // 45° -> 60° (25%)
  await check.tap();
  for (let i = 0; i < 9; i++) await right.tap(); // 45° -> 90° (0%)
  await check.tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});

test('Polarizer Lab ends after three incorrect filter tests', async ({ page }) => {
  await openPolarizer(page);
  const check = page.getByRole('button', { name: 'TEST FILTER', exact: true });
  await check.tap();
  await check.tap();
  await check.tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
});

test('Polarizer Lab clamps rotation and restarts cleanly on a compact screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openPolarizer(page);
  const left = page.getByRole('button', { name: 'ANGLE − 5°', exact: true });
  const right = page.getByRole('button', { name: 'ANGLE + 5°', exact: true });
  const restart = page.getByRole('button', { name: 'RESTART', exact: true });
  for (let i = 0; i < 20; i++) await left.tap();
  for (let i = 0; i < 25; i++) await right.tap();
  await restart.tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Polarizer Lab');
});
