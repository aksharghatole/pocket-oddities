import { test, expect } from '@playwright/test';

test('compact Android touchscreen completes three rugby lineouts', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Rugby Lineout Captain');
  await page.getByRole('button', { name: 'Play Pocket Rugby Lineout Captain', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Rugby Lineout Captain');
  const controls = page.locator('#game-controls button');
  await expect(controls).toHaveCount(5);
  await controls.nth(3).tap();
  await controls.nth(0).tap();
  await controls.nth(1).tap();
  await controls.nth(2).tap();
  await controls.nth(3).tap();
  await controls.nth(0).tap();
  await controls.nth(0).tap();
  await controls.nth(1).tap();
  await controls.nth(2).tap();
  await controls.nth(2).tap();
  await controls.nth(3).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});

test('compact Android touchscreen can restart a failed lineout session', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Rugby Lineout Captain');
  await page.getByRole('button', { name: 'Play Pocket Rugby Lineout Captain', exact: true }).tap();
  const controls = page.locator('#game-controls button');
  await controls.nth(1).tap();
  await controls.nth(3).tap();
  await controls.nth(3).tap();
  await controls.nth(3).tap();
  await expect(page.locator('#overlay-title')).toBeVisible();
  await page.locator('#back-btn').tap();
  await page.getByRole('button', { name: 'Play Pocket Rugby Lineout Captain', exact: true }).tap();
  await page.locator('#game-controls button').nth(4).tap();
  await expect(page.locator('#play-screen')).toBeVisible();
});
