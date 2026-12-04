import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Moon Lander');
  await page.getByRole('button', { name: 'Play Pocket Moon Lander' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Moon Lander');
}

test('land softly on all three pads with touch thrust controls', async ({ page }) => {
  await start(page);
  const route = [
    'Coast','Coast','Coast','Burn','Burn','Burn','Coast',
    'Coast','Coast','Coast','Burn','Burn','Coast','Burn',
    'Coast','Coast','Coast','Burn','Coast','Burn','Burn'
  ];
  for (const move of route) await page.getByRole('button', { name: move, exact: true }).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Three soft touchdowns');
  await expect(page.locator('#score')).toHaveText('300');
});

test('three hard landings end the mission and restart restores fuel', async ({ page }) => {
  await start(page);
  for (let crash = 0; crash < 3; crash++) {
    for (let step = 0; step < 4; step++) await page.getByRole('button', { name: 'Coast', exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three hard landings');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-title')).toHaveText('Pocket Moon Lander');
});
