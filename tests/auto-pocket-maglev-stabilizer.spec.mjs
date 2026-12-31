import { test, expect } from '@playwright/test';

test('compact Android touchscreen calibrates all three maglev payloads', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Maglev Stabilizer');
  await page.getByRole('button', { name: 'Play Pocket Maglev Stabilizer', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Maglev Stabilizer');
  const arena = page.locator('#arena');
  const tap = async (x, y) => {
    const box = await arena.boundingBox();
    await arena.tap({ position: { x: x * box.width / 360, y: y * box.height / 450 } });
  };
  await tap(150, 300); await tap(150, 300); await tap(210, 300); await tap(180, 420);
  await tap(150, 300); await tap(180, 420);
  await tap(150, 300); await tap(150, 300); await tap(180, 420);
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
