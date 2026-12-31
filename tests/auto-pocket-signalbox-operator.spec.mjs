import { test, expect } from '@playwright/test';

test('compact Android touchscreen routes all three trains safely', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Signalbox Operator');
  await page.getByRole('button', { name: 'Play Pocket Signalbox Operator', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Signalbox Operator');

  const arena = page.locator('#arena');
  // Express uses the default main route.
  await arena.tap({ position: { x: 180, y: 410 } });
  // Freight uses the siding: advance both interlocking selectors once.
  await arena.tap({ position: { x: 90, y: 340 } });
  await arena.tap({ position: { x: 270, y: 340 } });
  await arena.tap({ position: { x: 180, y: 410 } });
  // Shunter uses the depot loop: advance both selectors twice.
  await arena.tap({ position: { x: 90, y: 340 } });
  await arena.tap({ position: { x: 90, y: 340 } });
  await arena.tap({ position: { x: 270, y: 340 } });
  await arena.tap({ position: { x: 270, y: 340 } });
  await arena.tap({ position: { x: 180, y: 410 } });

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});