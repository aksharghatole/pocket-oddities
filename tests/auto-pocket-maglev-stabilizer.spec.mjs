import { test, expect } from '@playwright/test';

test('compact Android touchscreen calibrates all three maglev payloads', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Maglev Stabilizer');
  await page.getByRole('button', { name: 'Play Pocket Maglev Stabilizer', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Maglev Stabilizer');

  // Stage 1 starts at current 2, gap 3. Set current 4, gap 2.
  await page.getByRole('button', { name: 'CURRENT +', exact: true }).tap();
  await page.getByRole('button', { name: 'CURRENT +', exact: true }).tap();
  await page.getByRole('button', { name: 'GAP CLOSE', exact: true }).tap();
  await page.getByRole('button', { name: 'TEST LIFT', exact: true }).tap();

  // Stage 2: current 5, gap 2.
  await page.getByRole('button', { name: 'CURRENT +', exact: true }).tap();
  await page.getByRole('button', { name: 'TEST LIFT', exact: true }).tap();

  // Stage 3: current 3, gap 2.
  await page.getByRole('button', { name: 'CURRENT −', exact: true }).tap();
  await page.getByRole('button', { name: 'CURRENT −', exact: true }).tap();
  await page.getByRole('button', { name: 'TEST LIFT', exact: true }).tap();

  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
