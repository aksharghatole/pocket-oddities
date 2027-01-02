import { test, expect } from '@playwright/test';

test('320px Android touchscreen tempers all three chocolate batches', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Play Pocket Chocolate Temperer', exact: true }).tap();
  const controls = page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);

  // Dark: 36→45 melt, 45→27 seed, 27→31 working.
  for (let i = 0; i < 9; i++) await controls.nth(0).tap();
  for (let i = 0; i < 18; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 4; i++) await controls.nth(0).tap();
  await controls.nth(3).tap();

  // Milk: 36→45 melt, 45→26 seed, 26→29 working.
  for (let i = 0; i < 9; i++) await controls.nth(0).tap();
  for (let i = 0; i < 19; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) await controls.nth(0).tap();
  await controls.nth(3).tap();

  // White: 36→40 melt, 40→25 seed, 25→28 working.
  for (let i = 0; i < 4; i++) await controls.nth(0).tap();
  for (let i = 0; i < 15; i++) await controls.nth(1).tap();
  await controls.nth(2).tap();
  for (let i = 0; i < 3; i++) await controls.nth(0).tap();
  await controls.nth(3).tap();

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});

test('Android touch controls reject three premature temper tests', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Play Pocket Chocolate Temperer', exact: true }).tap();
  const controls = page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(6);
  for (let i = 0; i < 3; i++) await controls.nth(3).tap();
  await expect(page.locator('#overlay-title')).toBeVisible();
});
