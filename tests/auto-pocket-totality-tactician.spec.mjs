import { test, expect } from '@playwright/test';

test('compact Android touchscreen completes the eclipse sequence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Totality Tactician');
  await page.getByRole('button', { name: 'Play Pocket Totality Tactician', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Totality Tactician');
  const arena = page.locator('#arena');
  // Tap coordinates account for the 320px CSS canvas scaling.
  await arena.tap({ position: { x: 180, y: 330 } });
  await arena.tap({ position: { x: 180, y: 330 } });
  await arena.tap({ position: { x: 255, y: 250 } });
  await arena.tap({ position: { x: 180, y: 330 } });
  await arena.tap({ position: { x: 105, y: 250 } });
  await arena.tap({ position: { x: 180, y: 330 } });
  await arena.tap({ position: { x: 180, y: 330 } });
  await expect(page.locator('#score')).toHaveText('100');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
