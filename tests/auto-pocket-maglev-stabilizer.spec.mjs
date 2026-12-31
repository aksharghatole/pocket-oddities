import { test, expect } from '@playwright/test';

test('compact Android touchscreen calibrates all three maglev payloads', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Maglev Stabilizer');
  await page.getByRole('button', { name: 'Play Pocket Maglev Stabilizer', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Maglev Stabilizer');

  const arena = page.locator('#arena');
  // The expansion API exposes canvas touch coordinates; use real touch taps
  // rather than relying on optional HTML controls being mounted.
  await arena.tap({ position: { x: 150, y: 300 } });
  await arena.tap({ position: { x: 150, y: 300 } });
  await arena.tap({ position: { x: 210, y: 300 } });
  await arena.tap({ position: { x: 180, y: 420 } });

  await arena.tap({ position: { x: 150, y: 300 } });
  await arena.tap({ position: { x: 180, y: 420 } });

  await arena.tap({ position: { x: 150, y: 300 } });
  await arena.tap({ position: { x: 150, y: 300 } });
  await arena.tap({ position: { x: 180, y: 420 } });

  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
