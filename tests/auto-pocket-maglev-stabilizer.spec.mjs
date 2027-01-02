import { test, expect } from '@playwright/test';

test('compact Android touchscreen calibrates all three maglev payloads', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Maglev Stabilizer');
  await page.getByRole('button', { name: 'Play Pocket Maglev Stabilizer', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Maglev Stabilizer');
  const controls = page.locator('#game-controls button');
  await expect(controls).toHaveCount(6);
  // Actual mobile taps on the game’s large, dedicated control buttons.
  await controls.nth(1).tap(); await controls.nth(1).tap(); await controls.nth(2).tap(); await controls.nth(4).tap();
  await controls.nth(1).tap(); await controls.nth(4).tap();
  await controls.nth(0).tap(); await controls.nth(0).tap(); await controls.nth(4).tap();
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
