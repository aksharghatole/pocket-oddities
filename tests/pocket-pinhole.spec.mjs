import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pinhole');
  await page.getByRole('button', { name: 'Play Pocket Pinhole' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pinhole');
}

test('match all three exposure meters with touch controls', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: 'Exposure −', exact: true }).tap();
  await page.getByRole('button', { name: 'Take photo', exact: true }).tap();
  await page.getByRole('button', { name: 'Exposure +', exact: true }).tap();
  await page.getByRole('button', { name: 'Take photo', exact: true }).tap();
  await page.getByRole('button', { name: 'Take photo', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three clear frames');
  await expect(page.locator('#score')).toHaveText('300');
});

test('three bad exposures end the shoot and restart resets the camera', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Take photo', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three frames washed out');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Pinhole');
});
