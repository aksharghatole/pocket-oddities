import { test, expect } from '@playwright/test';

const landingRoutes = [
  ['Right pulse', 'Coast', 'Left pulse', 'Left pulse', 'Coast', 'Right pulse'],
  ['Left pulse', 'Coast', 'Right pulse', 'Right pulse', 'Coast', 'Left pulse'],
  ['Right pulse', 'Coast', 'Left pulse', 'Left pulse', 'Coast', 'Right pulse']
];

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Beacon Dive');
  await page.getByRole('button', { name: 'Play Pocket Beacon Dive' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Beacon Dive');
  await expect(page.locator('#clock')).toHaveText('150s');
}

test('land all three beacons with touch-only course corrections', async ({ page }) => {
  await start(page);
  for (const route of landingRoutes) {
    for (const action of route) {
      await page.getByRole('button', { name: action, exact: true }).tap();
    }
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Survey complete');
});

test('a steep descent ends the flight and restart restores fuel and course', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Coast', exact: true }).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('falling too fast');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('150s');
  await expect(page.locator('#game-title')).toHaveText('Pocket Beacon Dive');
});
