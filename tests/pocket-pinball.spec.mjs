import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pinball');
  await page.getByRole('button', { name: 'Play Pocket Pinball' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pinball');
}

async function flip(page, side) {
  await page.waitForTimeout(420);
  await page.getByRole('button', { name: side.toUpperCase() + ' FLIP', exact: true }).tap();
}

test('keep the marble alive for ten saves with Android touch flippers', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  for (const side of ['left','right','left','right','right','left','right','left','left','right']) {
    await flip(page, side);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Ten clean saves');
  await expect(page.locator('#score')).toHaveText('100');
  expect(errors).toEqual([]);
});

test('three wrong flippers drain the table and restart cleanly', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 3; i++) await flip(page, 'right');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('drained three times');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#game-title')).toHaveText('Pocket Pinball');
  await expect(page.locator('#score')).toHaveText('0');
});
