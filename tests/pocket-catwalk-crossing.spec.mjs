import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Catwalk Crossing');
  await page.getByRole('button', { name: 'Play Pocket Catwalk Crossing' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Catwalk Crossing');
}

test('guide the cat across all eight rows using touch lanes', async ({ page }) => {
  await start(page);
  for (const move of ['Lane left','Lane right','Stay','Lane right','Lane left','Lane right','Stay','Lane left']) {
    await page.getByRole('button', { name: move, exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Eight rows crossed');
});

test('three cart collisions end the crossing and restart', async ({ page }) => {
  await start(page);
  for (const move of ['Stay','Stay','Lane left','Lane right']) {
    await page.getByRole('button', { name: move, exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three bumps');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Catwalk Crossing');
});
