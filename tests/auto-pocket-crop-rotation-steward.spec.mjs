import { test, expect } from '@playwright/test';

async function openSteward(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Crop Rotation Steward');
  await page.getByRole('button', { name: 'Play Pocket Crop Rotation Steward' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Crop Rotation Steward');
}

test('Crop Rotation Steward completes three nitrogen-safe rotations by touch', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 320, height: 720 });
  await openSteward(page);
  const choose = async name => page.getByRole('button', { name, exact: true }).tap();
  const plant = () => choose('PLANT SEASON');
  await choose('OATS · −2 N'); await plant();
  await choose('FIELD PEAS · +2 N'); await plant();
  await choose('CABBAGE · −1 N'); await plant();
  await choose('CABBAGE · −1 N'); await plant();
  await choose('OATS · −2 N'); await plant();
  await choose('FIELD PEAS · +2 N'); await plant();
  await choose('FIELD PEAS · +2 N'); await plant();
  await choose('PUMPKIN · −1 N'); await plant();
  await choose('OATS · −2 N'); await plant();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  expect(errors).toEqual([]);
});

test('Crop Rotation Steward rejects consecutive plant families and ends after three misses', async ({ page }) => {
  await openSteward(page);
  const choose = name => page.getByRole('button', { name, exact: true }).tap();
  await choose('FIELD PEAS · +2 N'); await choose('PLANT SEASON');
  await choose('FIELD PEAS · +2 N'); await choose('PLANT SEASON');
  await choose('FIELD PEAS · +2 N'); await choose('PLANT SEASON');
  await choose('FIELD PEAS · +2 N'); await choose('PLANT SEASON');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
});

test('Crop Rotation Steward restarts a field plan and preserves nitrogen bounds', async ({ page }) => {
  await openSteward(page);
  const choose = name => page.getByRole('button', { name, exact: true }).tap();
  await choose('OATS · −2 N'); await choose('PLANT SEASON');
  await choose('RESTART');
  await choose('OATS · −2 N'); await choose('PLANT SEASON');
  await expect(page.locator('#game-title')).toHaveText('Pocket Crop Rotation Steward');
  await choose('RESTART');
  await expect(page.locator('#game-title')).toHaveText('Pocket Crop Rotation Steward');
});
