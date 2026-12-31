import { test, expect } from '@playwright/test';

test('compact Android touchscreen completes the five-shot hockey shootout', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Hockey Goalie');
  await page.getByRole('button', { name: 'Play Pocket Hockey Goalie', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Hockey Goalie');
  const controls = page.locator('#game-controls button');
  await expect(controls).toHaveCount(5);
  await controls.nth(0).tap(); await controls.nth(3).tap();
  await controls.nth(1).tap(); await controls.nth(3).tap();
  await controls.nth(2).tap(); await controls.nth(3).tap();
  await controls.nth(0).tap(); await controls.nth(3).tap();
  await controls.nth(1).tap(); await controls.nth(3).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('100');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});