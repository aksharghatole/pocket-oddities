import { test, expect } from '@playwright/test';

test('compact Android touchscreen completes the eclipse sequence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Totality Tactician');
  await page.getByRole('button', { name: 'Play Pocket Totality Tactician', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Totality Tactician');
  const arena = page.locator('#arena');
  const tap = async (x, y) => {
    const box = await arena.boundingBox();
    await arena.tap({ position: { x: x * box.width / 360, y: y * box.height / 450 } });
  };
  await tap(180, 380);
  await tap(180, 380);
  await tap(255, 305);
  await tap(180, 380);
  await tap(105, 305);
  await tap(180, 380);
  await tap(180, 380);
  await expect(page.locator('#score')).toHaveText('100');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
