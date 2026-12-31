import { test, expect } from '@playwright/test';

test('compact Android touchscreen completes the eclipse sequence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Totality Tactician');
  await page.getByRole('button', { name: 'Play Pocket Totality Tactician', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Totality Tactician');
  const controls = page.locator('#game-controls button');
  await expect(controls).toHaveCount(4);
  await controls.nth(2).tap();
  await controls.nth(2).tap();
  await controls.nth(1).tap();
  await controls.nth(2).tap();
  await controls.nth(0).tap();
  await controls.nth(2).tap();
  await controls.nth(2).tap();
  await expect(page.locator('#score')).toHaveText('100');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
