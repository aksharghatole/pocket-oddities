import { test, expect } from '@playwright/test';

test('compact Android touchscreen wins three volleyball serve points', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Volleyball Serve Coach');
  await page.getByRole('button', { name: 'Play Pocket Volleyball Serve Coach', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Volleyball Serve Coach');
  const arena = page.locator('#arena');
  const tap = async (x, y) => {
    const box = await arena.boundingBox();
    await arena.tap({ position: { x: x * box.width / 360, y: y * box.height / 450 } });
  };
  await tap(180, 410);
  await tap(90, 340);
  await tap(270, 340);
  await tap(180, 410);
  await tap(90, 340);
  await tap(90, 340);
  await tap(270, 340);
  await tap(270, 340);
  await tap(180, 410);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});