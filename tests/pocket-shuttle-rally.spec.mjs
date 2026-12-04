import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Shuttle Rally');
  await page.getByRole('button', { name: 'Play Pocket Shuttle Rally' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Shuttle Rally');
}

test('return eight shuttles with touch lane controls', async ({ page }) => {
  await start(page);
  for (const lane of ['Left','Right','Center','Left','Center','Right','Left','Right']) {
    await page.getByRole('button', { name: lane, exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

test('three missed lanes end the rally and restart', async ({ page }) => {
  await start(page);
  for (const lane of ['Right','Center','Left']) await page.getByRole('button', { name: lane, exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Shuttle Rally');
});
