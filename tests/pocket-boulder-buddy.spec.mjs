import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Boulder Buddy');
  await page.getByRole('button', { name: 'Play Pocket Boulder Buddy' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Boulder Buddy');
}

test('climb a safe eight-hold route with two touch shake-outs', async ({ page }) => {
  await start(page);
  const route = ['Climb left','Climb center','Climb right'];
  for (const move of route) await page.getByRole('button', { name: move, exact: true }).tap();
  await page.getByRole('button', { name: 'Shake out', exact: true }).tap();
  for (const move of ['Climb center','Climb center','Climb right','Climb center']) {
    await page.getByRole('button', { name: move, exact: true }).tap();
  }
  await page.getByRole('button', { name: 'Shake out', exact: true }).tap();
  await page.getByRole('button', { name: 'Climb right', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Top out');
});

test('empty energy causes slips; restart resets the climb', async ({ page }) => {
  await start(page);
  for (const move of ['Climb left','Climb center','Climb right','Climb center','Climb center']) {
    await page.getByRole('button', { name: move, exact: true }).tap();
  }
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Climb center', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three slips');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Boulder Buddy');
});
