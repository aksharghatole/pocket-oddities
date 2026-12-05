import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Jellyfish Sorter');
  await page.getByRole('button', { name: 'Play Pocket Jellyfish Sorter' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Jellyfish Sorter');
  await expect(page.locator('#clock')).toHaveText('80s');
}

async function tapPool(page, name, count = 1) {
  for (let i = 0; i < count; i++) {
    await page.getByRole('button', { name, exact: true }).tap();
  }
}

test('sorts eight moon-jellies through touch pool buttons', async ({ page }) => {
  await start(page);
  await tapPool(page, 'LEFT POOL');
  await tapPool(page, 'RIGHT POOL', 2);
  await tapPool(page, 'LEFT POOL');
  await tapPool(page, 'RIGHT POOL');
  await tapPool(page, 'LEFT POOL', 2);
  await tapPool(page, 'RIGHT POOL');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All eight moon-jellies');
});

test('three wrong pool choices end the tide and restart', async ({ page }) => {
  await start(page);
  await tapPool(page, 'RIGHT POOL', 3);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await tapPool(page, 'LEFT POOL');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
