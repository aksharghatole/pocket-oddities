import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Opposite Day');
  await page.getByRole('button', { name: 'Play Pocket Opposite Day' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Opposite Day');
}

test('reverse ten arrows with Android touch buttons', async ({ page }) => {
  await start(page);
  const moves = ['Move down','Move right','Move up','Move left','Move down','Move up','Move right','Move left','Move up','Move down'];
  for (const move of moves) await page.getByRole('button', { name: move, exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Ten reversals');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three literal arrow-following mistakes end and restart the round', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Move up', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three wrong turns');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Opposite Day');
});
