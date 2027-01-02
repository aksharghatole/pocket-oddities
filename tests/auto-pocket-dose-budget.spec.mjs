import { test, expect } from '@playwright/test';

test('compact Android touchscreen completes the three dose-budget scenarios', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Dose Budget');
  await page.getByRole('button', { name: 'Play Pocket Dose Budget', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Dose Budget');
  const controls = page.locator('#game-controls button');
  await expect(controls).toHaveCount(7);
  const down = controls.nth(0), far = controls.nth(3), shield = controls.nth(4), measure = controls.nth(5);
  await down.tap(); await down.tap(); await far.tap(); await measure.tap();
  await down.tap(); await down.tap(); await far.tap(); await far.tap(); await measure.tap();
  await down.tap(); await down.tap(); await far.tap(); await shield.tap(); await shield.tap(); await measure.tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
