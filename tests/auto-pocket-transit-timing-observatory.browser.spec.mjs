import { test, expect } from '@playwright/test';

test('compact Android touchscreen calibrates three stellar transits', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Transit Timing Observatory');
  await page.getByRole('button', { name: 'Play Pocket Transit Timing Observatory', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Transit Timing Observatory');
  const speedUp = page.getByRole('button', { name: 'SPEED +' });
  const speedDown = page.getByRole('button', { name: 'SPEED −' });
  const record = page.getByRole('button', { name: 'RECORD TRANSIT' });
  await speedUp.tap();
  await record.tap();
  await speedDown.tap();
  await speedDown.tap();
  await record.tap();
  await speedUp.tap();
  await speedUp.tap();
  await speedUp.tap();
  await record.tap();
  await expect(page.locator('#score')).toHaveText('60');
});
