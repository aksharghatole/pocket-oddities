import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Signal Tuner');
  await page.getByRole('button', { name: 'Play Pocket Signal Tuner' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Signal Tuner');
  await expect(page.locator('#clock')).toHaveText('65s');
}

async function tap(page, name, count = 1) {
  for (let i = 0; i < count; i++) await page.getByRole('button', { name, exact: true }).tap();
}

test('tunes all four clear frequencies using touch controls', async ({ page }) => {
  await start(page);
  await tap(page, 'TUNE UP', 6);
  await tap(page, 'LOCK SIGNAL');
  await tap(page, 'TUNE DOWN', 12);
  await tap(page, 'LOCK SIGNAL');
  await tap(page, 'TUNE UP', 18);
  await tap(page, 'LOCK SIGNAL');
  await tap(page, 'TUNE DOWN', 12);
  await tap(page, 'LOCK SIGNAL');
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four stations, tuned cleanly');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three fuzzy locks end the broadcast and a restart works', async ({ page }) => {
  await start(page);
  await tap(page, 'LOCK SIGNAL', 3);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await tap(page, 'TUNE UP', 6);
  await tap(page, 'LOCK SIGNAL');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
