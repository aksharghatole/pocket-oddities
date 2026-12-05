import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Firebreak');
  await page.getByRole('button', { name: 'Play Pocket Firebreak' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Firebreak');
}

test('protect all three cabins through six ember waves using touch controls', async ({ page }) => {
  await start(page);
  const douse = ['Wet center','Wet left','Wet right','Wet center','Wet right'];
  for (let wave = 0; wave < 6; wave++) {
    if (douse[wave]) await page.getByRole('button', { name: douse[wave], exact: true }).tap();
    await page.getByRole('button', { name: 'Advance gust', exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('All six gusts passed');
});

test('unprotected fires exhaust a cabin and restart restores water and hearts', async ({ page }) => {
  await start(page);
  for (let wave = 0; wave < 4; wave++) await page.getByRole('button', { name: 'Advance gust', exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('last heart');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Firebreak');
});
